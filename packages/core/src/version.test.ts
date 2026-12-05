import { describe, expect, it } from "vitest";
import { compareVersions } from "./version";

describe("compareVersions", () => {
  it("compares numerically, not as strings", () => {
    expect(compareVersions("0.1.10", "0.1.9")).toBeGreaterThan(0);
    expect(compareVersions("0.1.9", "0.1.10")).toBeLessThan(0);
    expect(compareVersions("1.0.0", "0.99.99")).toBeGreaterThan(0);
  });
  it("ignores a v prefix, suffixes and missing parts", () => {
    expect(compareVersions("v0.1.5", "0.1.5")).toBe(0);
    expect(compareVersions("0.1.5-beta", "0.1.5")).toBe(0);
    expect(compareVersions("0.2", "0.2.0")).toBe(0);
  });
});
