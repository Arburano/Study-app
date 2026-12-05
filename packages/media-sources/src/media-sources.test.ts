import { describe, expect, it } from "vitest";
import type { Fetch } from "./http";
import { type SubtitleProvider, searchCascade } from "./subtitles";
import { searchTitles } from "./tmdb";
import { wyzieProvider } from "./wyzie";

function fakeFetch(routes: Record<string, unknown>, calls: string[] = []): Fetch {
  return async (url) => {
    calls.push(url);
    const key = Object.keys(routes).find((k) => url.startsWith(k));
    if (!key) return new Response("not found", { status: 404 });
    const body = routes[key];
    return new Response(typeof body === "string" ? body : JSON.stringify(body), { status: 200 });
  };
}

describe("TMDB", () => {
  it("keeps movies and shows with year, drops people", async () => {
    const fetch = fakeFetch({
      "https://api.themoviedb.org/3/search/multi": {
        results: [
          {
            id: 1,
            media_type: "movie",
            title: "Arrival",
            release_date: "2016-11-10",
            poster_path: "/a.jpg",
          },
          { id: 2, media_type: "tv", name: "The Office", first_air_date: "2005-03-24" },
          { id: 3, media_type: "person", name: "Amy Adams" },
        ],
      },
    });
    expect(await searchTitles(fetch, "t", "arr")).toEqual([
      { tmdbId: 1, kind: "movie", title: "Arrival", year: 2016, posterPath: "/a.jpg" },
      { tmdbId: 2, kind: "tv", title: "The Office", year: 2005, posterPath: null },
    ]);
  });
});

describe("Wyzie", () => {
  const results = [
    {
      id: "a",
      url: "https://sub.wyzie.io/c/1",
      format: "srt",
      language: "en",
      isHearingImpaired: true,
      release: "Rel.HI",
      downloadCount: 900,
    },
    {
      id: "b",
      url: "https://sub.wyzie.io/c/2",
      format: "srt",
      language: "en",
      isHearingImpaired: false,
      release: "Rel.A",
      downloadCount: 10,
    },
    { id: "c", url: "https://sub.wyzie.io/c/3", format: "sub", language: "en", release: "Rel.SUB" },
  ];

  it("sends season and episode together and ranks non-HI first", async () => {
    const calls: string[] = [];
    const wyzie = wyzieProvider(fakeFetch({ "https://sub.wyzie.io/search": results }, calls), "k");
    const found = await searchCascade([wyzie], {
      tmdbId: 2,
      season: 1,
      episode: 3,
      language: "en",
    });
    expect(found?.hits.map((h) => h.id)).toEqual(["b", "a"]); // .sub ми не читаємо
    const url = new URL(calls[0] ?? "");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      id: "2",
      language: "en",
      key: "k",
      season: "1",
      episode: "3",
    });
  });

  it("accepts a wrapped array and downloads the file text", async () => {
    const wyzie = wyzieProvider(
      fakeFetch({
        "https://sub.wyzie.io/search": { data: results },
        "https://sub.wyzie.io/c/2": "1\n00:00:01,000 --> 00:00:02,000\nHi\n",
      }),
      "k",
    );
    const [hit] = await wyzie
      .search({ tmdbId: 1, language: "en" })
      .then((h) => h.filter((x) => x.id === "b"));
    expect(hit).toBeDefined();
    if (!hit) return;
    expect(await wyzie.download(hit)).toEqual({
      fileName: "Rel.A.srt",
      text: "1\n00:00:01,000 --> 00:00:02,000\nHi\n",
    });
  });
});

describe("searchCascade", () => {
  const failing: SubtitleProvider = {
    id: "down",
    search: () => Promise.reject(new Error("offline")),
    download: () => Promise.reject(new Error("offline")),
  };
  const empty: SubtitleProvider = {
    id: "empty",
    search: async () => [],
    download: failing.download,
  };

  it("skips failing and empty providers, but reports the error if nothing worked", async () => {
    await expect(searchCascade([failing, empty], { tmdbId: 1, language: "en" })).rejects.toThrow(
      "offline",
    );
    expect(await searchCascade([empty], { tmdbId: 1, language: "en" })).toBeNull();
  });
});
