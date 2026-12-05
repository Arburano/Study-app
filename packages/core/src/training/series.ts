import { answerOptions, pick, type Rng, randInt } from "./random";

/** «Продовж ряд»: індуктивне мислення. Рівень 1–3 визначає, які правила можуть випасти. */
export interface SeriesQuestion {
  shown: number[];
  answer: number;
  options: number[];
  rule: SeriesRule;
}

export type SeriesRule =
  | "arithmetic"
  | "geometric"
  | "growingStep"
  | "alternating"
  | "squares"
  | "fibonacci";

const RULES_BY_LEVEL: Record<1 | 2 | 3, SeriesRule[]> = {
  1: ["arithmetic", "geometric"],
  2: ["arithmetic", "geometric", "growingStep", "squares"],
  3: ["growingStep", "alternating", "squares", "fibonacci"],
};

function build(rng: Rng, rule: SeriesRule, n: number): number[] {
  switch (rule) {
    case "arithmetic": {
      const start = randInt(rng, 1, 30);
      const step = randInt(rng, 2, 9) * (rng() < 0.25 ? -1 : 1);
      return Array.from({ length: n }, (_, i) => start + step * i);
    }
    case "geometric": {
      const start = randInt(rng, 1, 5);
      const ratio = randInt(rng, 2, 3);
      return Array.from({ length: n }, (_, i) => start * ratio ** i);
    }
    case "growingStep": {
      // 3, 4, 6, 9, 13 — крок зростає на d
      const out = [randInt(rng, 1, 20)];
      let step = randInt(rng, 1, 3);
      const d = randInt(rng, 1, 2);
      while (out.length < n) {
        out.push((out[out.length - 1] as number) + step);
        step += d;
      }
      return out;
    }
    case "alternating": {
      // два чергові кроки: +a, −b
      const out = [randInt(rng, 10, 30)];
      const a = randInt(rng, 3, 9);
      const b = randInt(rng, 1, a - 1);
      while (out.length < n) {
        const prev = out[out.length - 1] as number;
        out.push(out.length % 2 === 1 ? prev + a : prev - b);
      }
      return out;
    }
    case "squares": {
      const start = randInt(rng, 1, 6);
      const k = rng() < 0.5 ? 0 : randInt(rng, 1, 3);
      return Array.from({ length: n }, (_, i) => (start + i) ** 2 + k);
    }
    case "fibonacci": {
      const out = [randInt(rng, 1, 4), randInt(rng, 2, 6)];
      while (out.length < n) {
        out.push((out[out.length - 1] as number) + (out[out.length - 2] as number));
      }
      return out;
    }
  }
}

export function seriesQuestion(rng: Rng, level: 1 | 2 | 3): SeriesQuestion {
  const rule = pick(rng, RULES_BY_LEVEL[level]);
  const all = build(rng, rule, 6);
  const answer = all[5] as number;
  return { shown: all.slice(0, 5), answer, options: answerOptions(rng, answer), rule };
}

export const SERIES_LENGTH = 10;

/** Рівень за номером питання: 3 легкі, 4 середні, 3 складні; не нижче стартового. */
export function seriesLevel(index: number, start: 1 | 2 | 3 = 1): 1 | 2 | 3 {
  const base = index < 3 ? 1 : index < 7 ? 2 : 3;
  return Math.max(base, start) as 1 | 2 | 3;
}
