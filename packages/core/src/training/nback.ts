import { type Rng, randInt } from "./random";

/**
 * Просторовий N-back (робоча пам'ять): клітинка 3×3 світиться щокроку;
 * натиснути «Збіг», якщо позиція та сама, що N кроків тому.
 */
export const NBACK_CELLS = 9;
export const NBACK_TRIALS = 20;
export const NBACK_TARGET_SHARE = 0.3;

export function nbackSequence(rng: Rng, n: number, trials = NBACK_TRIALS): number[] {
  const seq: number[] = [];
  for (let i = 0; i < n + trials; i++) {
    const back = seq[i - n];
    if (back !== undefined && rng() < NBACK_TARGET_SHARE) {
      seq.push(back);
    } else {
      let cell = randInt(rng, 0, NBACK_CELLS - 1);
      // Нецільовий крок не має випадково збігтися.
      while (back !== undefined && cell === back) cell = randInt(rng, 0, NBACK_CELLS - 1);
      seq.push(cell);
    }
  }
  return seq;
}

export function isNbackTarget(seq: readonly number[], n: number, i: number): boolean {
  return i >= n && seq[i] === seq[i - n];
}

export interface NbackScore {
  hits: number;
  misses: number;
  falseAlarms: number;
  correctRejections: number;
  /** Частка правильних рішень, %. */
  accuracy: number;
}

/** `pressed[i]` — чи натиснули «Збіг» на кроці i. Оцінюються кроки з i ≥ n. */
export function nbackScore(
  seq: readonly number[],
  n: number,
  pressed: readonly boolean[],
): NbackScore {
  let hits = 0;
  let misses = 0;
  let falseAlarms = 0;
  let correctRejections = 0;
  for (let i = n; i < seq.length; i++) {
    const target = isNbackTarget(seq, n, i);
    const p = Boolean(pressed[i]);
    if (target && p) hits++;
    else if (target) misses++;
    else if (p) falseAlarms++;
    else correctRejections++;
  }
  const total = seq.length - n;
  const accuracy = total > 0 ? Math.round(((hits + correctRejections) / total) * 100) : 0;
  return { hits, misses, falseAlarms, correctRejections, accuracy };
}
