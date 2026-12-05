import { describe, expect, it } from "vitest";
import { isFinished, resumePosition, watchedFraction } from "./progress";

describe("watch progress", () => {
  it("treats the last 5% or the last 30 s as finished", () => {
    expect(isFinished(95_000, 100_000)).toBe(true);
    expect(isFinished(3_571_000, 3_600_000)).toBe(true);
    expect(isFinished(60_000, 3_600_000)).toBe(false);
    expect(isFinished(60_000, 0)).toBe(false);
    // короткий кліп: правило «останні 30 с» не діє
    expect(isFinished(9_000, 20_000)).toBe(false);
  });
  it("resumes a little earlier, but not near the start or the end", () => {
    expect(resumePosition(600_000, 3_600_000, false)).toBe(597_000);
    expect(resumePosition(600_000, null, false)).toBe(597_000);
    expect(resumePosition(4_000, 3_600_000, false)).toBeNull();
    expect(resumePosition(3_590_000, 3_600_000, false)).toBeNull();
    expect(resumePosition(600_000, 3_600_000, true)).toBeNull();
  });
  it("reports a clamped watched fraction", () => {
    expect(watchedFraction(30_000, 120_000, false)).toBe(0.25);
    expect(watchedFraction(30_000, null, false)).toBe(0);
    expect(watchedFraction(0, null, true)).toBe(1);
    expect(watchedFraction(200_000, 120_000, false)).toBe(1);
  });
});
