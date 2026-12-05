import { describe, expect, it } from "vitest";
import {
  cueAt,
  cueBefore,
  detectFormat,
  formatTimecode,
  parseAss,
  parseSrt,
  parseSubtitles,
  parseTimestamp,
  parseVtt,
  tokenize,
} from "./index";

const SRT = `﻿1
00:00:01,000 --> 00:00:02,500
<i>We caught</i> the suspect

2
00:00:03,000 --> 00:00:05,000
before he could
figure out our plan.

3
00:00:04,000 --> 00:00:04,500
broken because overlapping is fine

4
00:00:06,000 --> 00:00:05,000
end before start is dropped
`;

describe("timestamps", () => {
  it("parses srt, vtt and ass forms", () => {
    expect(parseTimestamp("00:01:02,345")).toBe(62_345);
    expect(parseTimestamp("01:02.345")).toBe(62_345);
    expect(parseTimestamp("1:00:00.00")).toBe(3_600_000);
    expect(parseTimestamp("0:00:01.5")).toBe(1_500);
    expect(parseTimestamp("garbage")).toBeNull();
  });
  it("formats timecodes", () => {
    expect(formatTimecode(862_000)).toBe("14:22");
    expect(formatTimecode(862_000, true)).toBe("00:14:22");
    expect(formatTimecode(3_723_900)).toBe("01:02:03");
    expect(formatTimecode(-5)).toBe("00:00");
  });
});

describe("srt", () => {
  const cues = parseSrt(SRT.replace(/\n/g, "\r\n"));
  it("reads cues, strips tags, keeps line breaks, drops invalid", () => {
    expect(cues).toHaveLength(3);
    expect(cues[0]).toEqual({ index: 0, start: 1000, end: 2500, text: "We caught the suspect" });
    expect(cues[1]?.text).toBe("before he could\nfigure out our plan.");
  });
});

describe("vtt", () => {
  const VTT = `WEBVTT - title

STYLE
::cue { color: yellow }

NOTE a comment --> with arrow-like text

intro
00:01.000 --> 00:02.000 align:start position:10%
<c.yellow>Hello</c> &amp; <00:01.500>welcome

00:00:03.000 --> 00:00:04.000
Second`;
  it("skips header, style and notes; reads settings-trailing timings", () => {
    const cues = parseVtt(VTT);
    expect(cues.map((c) => c.text)).toEqual(["Hello & welcome", "Second"]);
    expect(cues[0]?.start).toBe(1000);
  });
});

describe("ass", () => {
  const ASS = `[Script Info]
Title: test

[V4+ Styles]
Format: Name, Fontname
Style: Default,Arial

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:02.00,0:00:03.50,Default,,0,0,0,,{\\i1}Well,{\\i0} hello,\\Nthere
Comment: 0,0:00:04.00,0:00:05.00,Default,,0,0,0,,ignored
Dialogue: 0,0:00:01.00,0:00:01.80,Default,,0,0,0,,First`;
  it("reads dialogue lines in time order, with commas and line breaks", () => {
    const cues = parseAss(ASS);
    expect(cues.map((c) => c.text)).toEqual(["First", "Well, hello,\nthere"]);
    expect(cues[1]).toMatchObject({ start: 2000, end: 3500, index: 1 });
  });
  it("detects formats", () => {
    expect(detectFormat(ASS)).toBe("ass");
    expect(detectFormat("WEBVTT\n\n")).toBe("vtt");
    expect(detectFormat("1\n00:00:01,000 --> 00:00:02,000\nx")).toBe("srt");
    expect(detectFormat("", "Movie.EN.VTT")).toBe("vtt");
    expect(parseSubtitles(ASS, "a.ssa")).toHaveLength(2);
  });
});

describe("engine", () => {
  const cues = parseSrt(SRT);
  it("finds the playing cue, overlaps included", () => {
    expect(cueAt(cues, 500)).toBe(-1);
    expect(cueAt(cues, 1000)).toBe(0);
    expect(cueAt(cues, 2600)).toBe(-1);
    expect(cueAt(cues, 4200)).toBe(2);
    expect(cueAt(cues, 4700)).toBe(1); // перекрита репліка ще триває
    expect(cueAt([], 1000)).toBe(-1);
  });
  it("applies offset", () => {
    expect(cueAt(cues, 1500, 1000)).toBe(-1);
    expect(cueAt(cues, 2000, 1000)).toBe(0);
    expect(cueAt(cues, 500, -1000)).toBe(0);
  });
  it("finds the cue before a gap", () => {
    expect(cueBefore(cues, 2800)).toBe(0);
    expect(cueBefore(cues, 100)).toBe(-1);
  });
});

describe("tokenize", () => {
  it("splits words and keeps everything else verbatim", () => {
    const tokens = tokenize("“Don’t go,” she said — well-known rock'n'roll!");
    expect(tokens.map((t) => t.text).join("")).toBe(
      "“Don’t go,” she said — well-known rock'n'roll!",
    );
    expect(tokens.filter((t) => t.kind === "word").map((t) => t.norm)).toEqual([
      "don't",
      "go",
      "she",
      "said",
      "well-known",
      "rock'n'roll",
    ]);
  });
  it("handles non-Latin scripts and numbers", () => {
    expect(
      tokenize("Привіт, 2 світи")
        .filter((t) => t.kind === "word")
        .map((t) => t.text),
    ).toEqual(["Привіт", "2", "світи"]);
  });
});
