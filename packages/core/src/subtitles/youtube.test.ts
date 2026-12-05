import { describe, expect, it } from "vitest";
import { parseYouTubeJson3 } from "./youtube";

describe("parseYouTubeJson3", () => {
  it("reads manual captions with line breaks", () => {
    const json = JSON.stringify({
      events: [
        { tStartMs: 1000, dDurationMs: 2000, segs: [{ utf8: "Hello there,\nfriend." }] },
        { tStartMs: 4000, dDurationMs: 1500, segs: [{ utf8: "Bye." }] },
      ],
    });
    expect(parseYouTubeJson3(json)).toEqual([
      { index: 0, start: 1000, end: 3000, text: "Hello there,\nfriend." },
      { index: 1, start: 4000, end: 5500, text: "Bye." },
    ]);
  });

  it("joins word segments and trims overlapping auto-caption lines", () => {
    const json = JSON.stringify({
      events: [
        { tStartMs: 0, dDurationMs: 99999 }, // вікно без тексту
        {
          tStartMs: 500,
          dDurationMs: 4000,
          segs: [{ utf8: "we" }, { utf8: " caught" }, { utf8: " the" }],
        },
        { tStartMs: 2500, dDurationMs: 10, segs: [{ utf8: "\n" }] },
        { tStartMs: 2510, dDurationMs: 4000, segs: [{ utf8: "suspect" }, { utf8: "  today" }] },
      ],
    });
    expect(parseYouTubeJson3(json)).toEqual([
      { index: 0, start: 500, end: 2510, text: "we caught the" },
      { index: 1, start: 2510, end: 6510, text: "suspect today" },
    ]);
  });

  it("returns nothing for invalid input", () => {
    expect(parseYouTubeJson3("not json")).toEqual([]);
    expect(parseYouTubeJson3("{}")).toEqual([]);
  });
});
