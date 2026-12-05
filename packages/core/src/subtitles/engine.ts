import type { Cue } from "./parse";

/**
 * Пошук репліки за часом відео (бінарний пошук). `offsetMs` — ручне зміщення субтитрів:
 * додатне — субтитри показуються пізніше.
 * Повертає індекс репліки, що звучить зараз, або -1.
 */
export function cueAt(cues: readonly Cue[], timeMs: number, offsetMs = 0): number {
  const t = timeMs - offsetMs;
  let lo = 0;
  let hi = cues.length - 1;
  let found = -1;
  // остання репліка з start <= t
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if ((cues[mid] as Cue).start <= t) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  // перекриття: шукаємо назад репліку, що ще триває
  for (let i = found; i >= 0 && i > found - 4; i--) {
    if (t < (cues[i] as Cue).end) return i;
  }
  return -1;
}

/** Остання репліка, що почалась до цього часу (для «повторити» між репліками). */
export function cueBefore(cues: readonly Cue[], timeMs: number, offsetMs = 0): number {
  const t = timeMs - offsetMs;
  let lo = 0;
  let hi = cues.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if ((cues[mid] as Cue).start <= t) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found;
}

/** Час відео (мс), з якого починається репліка з урахуванням зміщення. */
export function cueStartTime(cue: Cue, offsetMs = 0): number {
  return Math.max(0, cue.start + offsetMs);
}

/** `1:02:03` / `14:22` для таймкоду; години — лише якщо потрібні. */
export function formatTimecode(ms: number, withHours = false): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 || withHours ? `${String(h).padStart(2, "0")}:${mm}:${ss}` : `${mm}:${ss}`;
}
