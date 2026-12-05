import type { Cue } from "./parse";

interface Json3Event {
  tStartMs?: number;
  dDurationMs?: number;
  segs?: { utf8?: string }[];
}

/**
 * Субтитри YouTube у форматі json3 (так їх віддає yt-dlp з `--sub-format json3`).
 * Ручні — звичайні репліки. Автоматичні — «рядки, що повзуть»: кожен наступний рядок
 * з'являється, поки попередній ще на екрані, тож кінець репліки обрізається початком
 * наступної, щоб у кожен момент була одна репліка (як очікує `cueAt`).
 */
export function parseYouTubeJson3(input: string): Cue[] {
  let data: { events?: Json3Event[] };
  try {
    data = JSON.parse(input) as { events?: Json3Event[] };
  } catch {
    return [];
  }
  const raw = (data.events ?? [])
    .map((e) => ({
      start: e.tStartMs ?? 0,
      end: (e.tStartMs ?? 0) + (e.dDurationMs ?? 0),
      text: (e.segs ?? [])
        .map((s) => s.utf8 ?? "")
        .join("")
        .split("\n")
        .map((line) => line.replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .join("\n"),
    }))
    .filter((c) => c.text !== "" && c.end > c.start)
    .sort((a, b) => a.start - b.start);

  const cues: Cue[] = [];
  for (let i = 0; i < raw.length; i++) {
    const cue = raw[i] as (typeof raw)[number];
    const next = raw[i + 1];
    const end = next && next.start > cue.start ? Math.min(cue.end, next.start) : cue.end;
    cues.push({ index: cues.length, start: cue.start, end, text: cue.text });
  }
  return cues;
}
