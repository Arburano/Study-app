/** Агрегати для графіків «Прогресу» (локальний час пристрою). */

export interface MinutesEntry {
  minutes: number;
  at: number;
}

export interface DayBucket {
  /** Початок дня, мс (локальна північ). */
  day: number;
  minutes: number;
}

export function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Хвилини по днях за останні `days` днів, включно з сьогодні; порожні дні — 0. */
export function minutesByDay(entries: readonly MinutesEntry[], now: number, days = 7): DayBucket[] {
  const today = startOfDay(now);
  const buckets: DayBucket[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i); // через setDate — коректно при переході на літній час
    buckets.push({ day: d.getTime(), minutes: 0 });
  }
  const index = new Map(buckets.map((b, i) => [b.day, i]));
  for (const e of entries) {
    const i = index.get(startOfDay(e.at));
    if (i !== undefined) (buckets[i] as DayBucket).minutes += e.minutes;
  }
  for (const b of buckets) b.minutes = Math.round(b.minutes * 10) / 10;
  return buckets;
}

export interface ScorePoint {
  at: number;
  score: number;
  level: number | null;
}

/** Останні `limit` спроб вправи в хронологічному порядку. */
export function recentScores<T extends ScorePoint & { exercise: string }>(
  attempts: readonly T[],
  exercise: string,
  limit = 20,
): ScorePoint[] {
  return attempts
    .filter((a) => a.exercise === exercise)
    .sort((a, b) => a.at - b.at)
    .slice(-limit)
    .map(({ at, score, level }) => ({ at, score, level }));
}

/** Поточна серія днів поспіль з активністю (сьогодні без активності серію не обриває). */
export function streakDays(entries: readonly MinutesEntry[], now: number): number {
  const days = new Set(entries.filter((e) => e.minutes > 0).map((e) => startOfDay(e.at)));
  const d = new Date(startOfDay(now));
  if (!days.has(d.getTime())) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (days.has(d.getTime())) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}
