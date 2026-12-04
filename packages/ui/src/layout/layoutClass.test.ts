import { describe, expect, it } from "vitest";
import { computeLayoutClass } from "./layoutClass";

describe("computeLayoutClass", () => {
  it.each([
    [390, 844, "compact"],
    [360, 640, "compact"],
    [844, 390, "compact-landscape"],
    [932, 430, "compact-landscape"],
    [768, 1024, "medium"],
    [1024, 600, "expanded"],
    [1440, 900, "expanded"],
    [1280, 470, "compact-landscape"], // дуже низьке вікно ПК поводиться як landscape
  ] as const)("%i×%i → %s", (w, h, expected) => {
    expect(computeLayoutClass(w, h)).toBe(expected);
  });
});
