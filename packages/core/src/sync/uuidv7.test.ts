import { describe, expect, it } from "vitest";
import { uuidv7 } from "./uuidv7";

describe("uuidv7", () => {
  it("has version 7 and RFC variant", () => {
    const id = uuidv7();
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it("encodes the timestamp so ids sort by creation time", () => {
    const zeros = new Uint8Array(10);
    expect(uuidv7(1, zeros) < uuidv7(2, zeros)).toBe(true);
    expect(uuidv7(0x0123456789ab, zeros).startsWith("01234567-89ab-7")).toBe(true);
  });

  it("produces unique ids", () => {
    const ids = new Set(Array.from({ length: 1000 }, () => uuidv7(42)));
    expect(ids.size).toBe(1000);
  });
});
