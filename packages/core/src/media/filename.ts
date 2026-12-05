/** Що вдалося зрозуміти з імені відеофайлу: `Show.Name.S01E02.1080p.WEB.mkv`. */
export interface ReleaseGuess {
  title: string;
  year: number | null;
  season: number | null;
  episode: number | null;
}

const NOISE =
  /\b(2160p|1080p|720p|480p|4k|uhd|hdr|web[- ]?dl|webrip|web|bluray|blu[- ]?ray|brrip|bdrip|dvdrip|hdtv|x264|x265|h\.?264|h\.?265|hevc|aac\d?(\.\d)?|ddp?\d?(\.\d)?|atmos|10bit|proper|repack|extended|remastered)\b/i;

/**
 * Назва, рік, сезон і серія з імені файлу релізу. Розпізнає `S01E02`, `1x02` і рік у дужках
 * чи крапками; усе після цих міток (якість, кодеки, група) відкидається.
 */
export function guessRelease(fileName: string): ReleaseGuess {
  const base = fileName.replace(/\.[a-z0-9]{2,4}$/i, "").replace(/[._]+/g, " ");
  let season: number | null = null;
  let episode: number | null = null;
  let cut = base.length;

  const se = /\bs(\d{1,2})\s?e(\d{1,3})\b/i.exec(base) ?? /\b(\d{1,2})x(\d{2,3})\b/i.exec(base);
  if (se) {
    season = Number(se[1]);
    episode = Number(se[2]);
    cut = se.index;
  }
  // останній рік не на самому початку: «2001 A Space Odyssey 1968» → 1968
  const year = [...base.slice(0, cut).matchAll(/[([]?\b(19\d{2}|20\d{2})\b[)\]]?/g)]
    .filter((m) => m.index > 0)
    .at(-1);
  if (year) cut = Math.min(cut, year.index);
  const noise = NOISE.exec(base.slice(0, cut));
  if (noise) cut = Math.min(cut, noise.index);

  const title = base
    .slice(0, cut)
    .replace(/[-([]+\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
  return {
    title,
    year: year ? Number(year[1]) : null,
    season,
    episode,
  };
}
