import { z } from "zod";
import { type Fetch, getJson, ServiceError } from "./http";
import type { SubtitleHit, SubtitleProvider, SubtitleQuery } from "./subtitles";

const Item = z.object({
  id: z.union([z.string(), z.number()]),
  url: z.string().url(),
  format: z.string().nullish(),
  display: z.string().nullish(),
  language: z.string().nullish(),
  isHearingImpaired: z.boolean().nullish(),
  source: z.string().nullish(),
  release: z.string().nullish(),
  fileName: z.string().nullish(),
  downloadCount: z.number().nullish(),
});

const API = "https://sub.wyzie.io";

/** Масив результатів: відповідь — або сам масив, або об'єкт з масивом усередині. */
function items(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const inner = Object.values(data).find(Array.isArray);
    if (inner) return inner;
  }
  return [];
}

/**
 * Wyzie Subs (docs.wyzie.io): `GET /search?id=<tmdb>&season&episode&language&key`.
 * Ключ обов'язковий (безкоштовний — 1000 запитів на день); `url` результату віддає сам файл.
 */
export function wyzieProvider(fetch: Fetch, key: string): SubtitleProvider {
  return {
    id: "wyzie",
    async search(q: SubtitleQuery): Promise<SubtitleHit[]> {
      const params = new URLSearchParams({ id: String(q.tmdbId), language: q.language, key });
      // Сезон і серія — лише разом (інакше 400).
      if (q.season != null && q.episode != null) {
        params.set("season", String(q.season));
        params.set("episode", String(q.episode));
      }
      let data: unknown;
      try {
        data = await getJson(fetch, "Wyzie", `${API}/search?${params}`);
      } catch (e) {
        if (e instanceof ServiceError && e.status === 404) return []; // нічого не знайдено
        throw e;
      }
      const hits: SubtitleHit[] = [];
      for (const raw of items(data)) {
        const r = Item.safeParse(raw);
        if (!r.success) continue;
        const format = (r.data.format ?? "srt").toLowerCase();
        hits.push({
          provider: "wyzie",
          id: String(r.data.id),
          url: r.data.url,
          name: r.data.release || r.data.fileName || r.data.display || r.data.language || "",
          language: r.data.language ?? q.language,
          format,
          hearingImpaired: r.data.isHearingImpaired ?? false,
          downloads: r.data.downloadCount ?? null,
          source: r.data.source ?? null,
        });
      }
      return hits;
    },
    async download(hit: SubtitleHit): Promise<{ fileName: string; text: string }> {
      const res = await fetch(hit.url);
      if (!res.ok) throw new ServiceError("Wyzie", res.status);
      return { fileName: `${hit.name || hit.id}.${hit.format}`, text: await res.text() };
    },
  };
}
