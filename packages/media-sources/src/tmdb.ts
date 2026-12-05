import { z } from "zod";
import { type Fetch, getJson } from "./http";

/** Фільм або серіал з TMDB — щоб знайти субтитри за `tmdb_id`. */
export interface TitleHit {
  tmdbId: number;
  kind: "movie" | "tv";
  title: string;
  year: number | null;
  posterPath: string | null;
}

const Result = z.object({
  id: z.number(),
  media_type: z.string().optional(),
  title: z.string().nullish(),
  name: z.string().nullish(),
  release_date: z.string().nullish(),
  first_air_date: z.string().nullish(),
  poster_path: z.string().nullish(),
});
const Page = z.object({ results: z.array(z.unknown()) });

const API = "https://api.themoviedb.org/3";

/**
 * Пошук фільмів і серіалів (`/search/multi`). Авторизація — Read Access Token у заголовку
 * `Authorization: Bearer` (developer.themoviedb.org/docs/authentication).
 */
export async function searchTitles(
  fetch: Fetch,
  token: string,
  query: string,
  language = "en-US",
): Promise<TitleHit[]> {
  const params = new URLSearchParams({ query, language, include_adult: "false" });
  const data = Page.parse(
    await getJson(fetch, "TMDB", `${API}/search/multi?${params}`, {
      Authorization: `Bearer ${token}`,
    }),
  );
  const hits: TitleHit[] = [];
  for (const raw of data.results) {
    const r = Result.safeParse(raw);
    if (!r.success) continue;
    const kind = r.data.media_type;
    if (kind !== "movie" && kind !== "tv") continue; // люди тощо
    const date = (kind === "movie" ? r.data.release_date : r.data.first_air_date) ?? "";
    hits.push({
      tmdbId: r.data.id,
      kind,
      title: (kind === "movie" ? r.data.title : r.data.name) ?? "",
      year: /^\d{4}/.test(date) ? Number(date.slice(0, 4)) : null,
      posterPath: r.data.poster_path ?? null,
    });
  }
  return hits;
}
