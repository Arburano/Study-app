/** Детермінований генератор (mulberry32) — щоб вправи можна було відтворити в тестах. */
export type Rng = () => number;

export function createRng(seed: number = Date.now()): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ціле в межах [min, max] включно. */
export function randInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function pick<T>(rng: Rng, items: readonly T[]): T {
  const item = items[Math.floor(rng() * items.length)];
  if (item === undefined) throw new Error("pick from empty list");
  return item;
}

export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/**
 * Чотири варіанти відповіді: правильна + три правдоподібні відволікачі поруч із нею
 * (різні, без повторів; для невід'ємної відповіді — без від'ємних), у випадковому порядку.
 */
export function answerOptions(rng: Rng, answer: number, count = 4): number[] {
  const spread = Math.max(3, Math.round(Math.abs(answer) * 0.15));
  const options = new Set<number>([answer]);
  let guard = 0;
  while (options.size < count && guard++ < 200) {
    const candidate = answer + randInt(rng, 1, spread) * (rng() < 0.5 ? -1 : 1);
    // Для невід'ємної відповіді від'ємні варіанти — очевидно хибні, не підказуємо ними.
    if (answer >= 0 && candidate < 0) continue;
    options.add(candidate);
  }
  for (let d = 1; options.size < count; d++) options.add(answer + d);
  return shuffle(rng, [...options]);
}
