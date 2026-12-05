import { describe, expect, it } from "vitest";
import {
  asLevel3,
  CORSI_START,
  corsiStart,
  createRng,
  DEFAULT_LEVEL,
  DIFF_LEVELS,
  diffRound,
  EXERCISES,
  isNbackTarget,
  MATRIX_LENGTH,
  matrixLevel,
  matrixQuestion,
  minutesByDay,
  NBACK_TRIALS,
  nbackScore,
  nbackSequence,
  nextLevel,
  recentScores,
  seriesLevel,
  startOfDay,
  streakDays,
} from "./index";

const seeds = Array.from({ length: 200 }, (_, i) => i + 1);

describe("n-back", () => {
  it("has targets near the planned share and no accidental matches", () => {
    let targets = 0;
    for (const seed of seeds) {
      const seq = nbackSequence(createRng(seed), 2);
      expect(seq).toHaveLength(2 + NBACK_TRIALS);
      for (let i = 2; i < seq.length; i++) if (isNbackTarget(seq, 2, i)) targets++;
    }
    const share = targets / (seeds.length * NBACK_TRIALS);
    expect(share).toBeGreaterThan(0.2);
    expect(share).toBeLessThan(0.4);
  });

  it("scores hits, misses, false alarms", () => {
    const seq = [1, 2, 1, 2, 3, 4];
    // targets at i=2,3
    const res = nbackScore(seq, 2, [false, false, true, false, true, false]);
    expect(res).toEqual({ hits: 1, misses: 1, falseAlarms: 1, correctRejections: 1, accuracy: 50 });
    expect(nbackScore(seq, 2, [false, false, true, true, false, false]).accuracy).toBe(100);
  });
});

describe("matrix", () => {
  it("answer completes the rule at every level", () => {
    for (const seed of seeds) {
      for (const level of [1, 2, 3] as const) {
        const q = matrixQuestion(createRng(seed), level);
        expect(q.cells).toHaveLength(9);
        expect(q.options).toContain(q.answer);
        const [a, b, c, d, e, f, g, h, i] = q.cells as [
          number,
          number,
          number,
          number,
          number,
          number,
          number,
          number,
          number,
        ];
        switch (q.rule) {
          case "rowStep":
            expect(i - h).toBe(h - g);
            expect(i - h).toBe(c - b);
            break;
          case "rowSum":
            expect(g + h + i).toBe(a + b + c);
            break;
          case "rowProduct":
            expect(i).toBe(g * h);
            break;
          case "rowPlusCol":
            expect(i - h).toBe(f - e);
            expect(i - f).toBe(h - e);
            break;
          case "rowTimesCol":
            expect(i * a).toBe(g * c);
            break;
        }
        expect(d + e + f).toBeTypeOf("number");
      }
    }
  });

  it("ramps levels and respects the start level", () => {
    expect(Array.from({ length: MATRIX_LENGTH }, (_, i) => matrixLevel(i))).toEqual([
      1, 1, 1, 2, 2, 2, 3, 3,
    ]);
    expect(matrixLevel(0, 3)).toBe(3);
    expect(seriesLevel(0, 2)).toBe(2);
  });
});

describe("differences", () => {
  it("right grid differs exactly at the listed cells", () => {
    for (const seed of seeds) {
      for (const level of [1, 2, 3] as const) {
        const r = diffRound(createRng(seed), level);
        const { size, diffs } = DIFF_LEVELS[level];
        expect(r.left).toHaveLength(size * size);
        expect(r.diffs).toHaveLength(diffs);
        const actual = r.left.flatMap((v, i) => (v !== r.right[i] ? [i] : []));
        expect(actual).toEqual(r.diffs);
      }
    }
  });
});

describe("adaptive level", () => {
  it("defaults without history", () => {
    for (const e of EXERCISES) expect(nextLevel(e.id)).toBe(DEFAULT_LEVEL[e.id]);
  });

  it("moves up after a strong run and down after a weak one, within bounds", () => {
    expect(nextLevel("nback", { score: 90, level: 2 })).toBe(3);
    expect(nextLevel("nback", { score: 50, level: 2 })).toBe(1);
    expect(nextLevel("nback", { score: 50, level: 1 })).toBe(1);
    expect(nextLevel("nback", { score: 95, level: 4 })).toBe(4);
    expect(nextLevel("series", { score: 10, level: 3 })).toBe(3);
    expect(nextLevel("series", { score: 6, level: 2 })).toBe(2);
    expect(nextLevel("sprint", { score: 25, level: null })).toBe(2);
    expect(nextLevel("differences", { score: 20, level: 1 })).toBe(2);
    expect(nextLevel("differences", { score: 120, level: 2 })).toBe(1);
    expect(nextLevel("schulte", { score: 10, level: 1 })).toBe(1);
  });

  it("corsi starts one shorter than the last span", () => {
    expect(nextLevel("corsi", { score: 7, level: 3 })).toBe(6);
    expect(nextLevel("corsi", { score: 2, level: 3 })).toBe(3);
    expect(corsiStart(6).length).toBe(6);
    expect(corsiStart(6).span).toBe(5);
    expect(corsiStart().span).toBe(0);
    expect(corsiStart().length).toBe(CORSI_START);
    expect(asLevel3(7)).toBe(3);
  });
});

describe("stats", () => {
  const day = (d: number, h = 12) => new Date(2026, 11, d, h).getTime();

  it("buckets minutes by local day, oldest first, with empty days", () => {
    const res = minutesByDay(
      [
        { minutes: 10, at: day(5, 9) },
        { minutes: 5.55, at: day(5, 23) },
        { minutes: 3, at: day(3) },
        { minutes: 99, at: day(20) }, // поза вікном
      ],
      day(5, 15),
      3,
    );
    expect(res.map((b) => b.minutes)).toEqual([3, 0, 15.6]);
    expect(res[2]?.day).toBe(startOfDay(day(5)));
  });

  it("keeps the last N attempts of one exercise in order", () => {
    const attempts = [
      { exercise: "a", at: 3, score: 3, level: 1 },
      { exercise: "b", at: 1, score: 9, level: null },
      { exercise: "a", at: 1, score: 1, level: 1 },
      { exercise: "a", at: 2, score: 2, level: 2 },
    ];
    expect(recentScores(attempts, "a", 2).map((p) => p.score)).toEqual([2, 3]);
  });

  it("counts the streak without breaking on an empty today", () => {
    const e = (d: number) => ({ minutes: 5, at: day(d) });
    expect(streakDays([e(3), e(4), e(5)], day(5))).toBe(3);
    expect(streakDays([e(3), e(4)], day(5))).toBe(2);
    expect(streakDays([e(2), e(4)], day(5))).toBe(1);
    expect(streakDays([], day(5))).toBe(0);
  });
});
