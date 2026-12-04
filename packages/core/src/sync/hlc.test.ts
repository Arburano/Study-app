import { describe, expect, it } from "vitest";
import { compareRev, formatHlc, HlcClock, parseHlc } from "./hlc";

describe("HLC", () => {
  it("formats and parses round-trip", () => {
    const h = { ms: 1_733_200_000_000, counter: 10, deviceId: "pc-win" };
    expect(formatHlc(h)).toBe("1733200000000-000a-pc-win");
    expect(parseHlc(formatHlc(h))).toEqual(h);
  });

  it("is monotonic when the wall clock stands still or goes back", () => {
    let t = 1000;
    const clock = new HlcClock("a", () => t);
    const r1 = clock.tick();
    const r2 = clock.tick();
    t = 500; // годинник відкотився
    const r3 = clock.tick();
    expect(compareRev(r1, r2)).toBe(-1);
    expect(compareRev(r2, r3)).toBe(-1);
  });

  it("orders local changes after a received remote rev even if remote clock is ahead", () => {
    const local = new HlcClock("phone", () => 1000);
    const remoteRev = new HlcClock("pc", () => 5000).tick();
    local.receive(remoteRev);
    expect(compareRev(remoteRev, local.tick())).toBe(-1);
  });

  it("uses deviceId as a deterministic tie-breaker", () => {
    const a = new HlcClock("a", () => 1000).tick();
    const b = new HlcClock("b", () => 1000).tick();
    expect(compareRev(a, b)).toBe(-1);
  });

  it("rejects remote revs from a clock far in the future", () => {
    const clock = new HlcClock("a", () => 0);
    const future = formatHlc({ ms: 9_000_000_000_000, counter: 0, deviceId: "b" });
    expect(() => clock.receive(future)).toThrow();
  });

  it("rejects invalid device ids", () => {
    expect(() => new HlcClock("has space")).toThrow();
  });
});
