/** Що шукаємо: фільм або серія за TMDB id, мовою субтитрів (ISO 639-1). */
export interface SubtitleQuery {
  tmdbId: number;
  season?: number | null;
  episode?: number | null;
  language: string;
}

export interface SubtitleHit {
  provider: string;
  id: string;
  url: string;
  /** Назва релізу / файлу — щоб вибрати ту, що збігається з відео. */
  name: string;
  language: string;
  format: string;
  hearingImpaired: boolean;
  downloads: number | null;
  /** Звідки джерело взяло файл (для Wyzie — вихідний сайт). */
  source: string | null;
}

export interface SubtitleProvider {
  id: string;
  search(query: SubtitleQuery): Promise<SubtitleHit[]>;
  download(hit: SubtitleHit): Promise<{ fileName: string; text: string }>;
}

/** Каскад: перше джерело, що щось знайшло; помилку джерела пропускаємо, якщо далі є інші. */
export async function searchCascade(
  providers: SubtitleProvider[],
  query: SubtitleQuery,
): Promise<{ provider: SubtitleProvider; hits: SubtitleHit[] } | null> {
  let lastError: unknown = null;
  for (const provider of providers) {
    try {
      const hits = await provider.search(query);
      if (hits.length > 0) return { provider, hits: rank(hits) };
    } catch (e) {
      lastError = e;
    }
  }
  if (lastError) throw lastError;
  return null;
}

/** Для навчання зручніші звичайні субтитри (без [звуків]); далі — популярніші; формати, які ми читаємо. */
export function rank(hits: SubtitleHit[]): SubtitleHit[] {
  const readable = new Set(["srt", "vtt", "ass", "ssa"]);
  return hits
    .filter((h) => readable.has(h.format))
    .sort(
      (a, b) =>
        Number(a.hearingImpaired) - Number(b.hearingImpaired) ||
        (b.downloads ?? 0) - (a.downloads ?? 0),
    );
}
