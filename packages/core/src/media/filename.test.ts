import { describe, expect, it } from "vitest";
import { guessRelease } from "./filename";

describe("guessRelease", () => {
  it("reads series releases", () => {
    expect(guessRelease("The.Office.US.S02E05.1080p.WEB-DL.x264-GRP.mkv")).toEqual({
      title: "The Office US",
      year: null,
      season: 2,
      episode: 5,
    });
    expect(guessRelease("Friends 3x12 The One.mp4")).toEqual({
      title: "Friends",
      year: null,
      season: 3,
      episode: 12,
    });
  });
  it("reads movie releases with a year", () => {
    expect(guessRelease("Inception.2010.1080p.BluRay.x264.mkv")).toEqual({
      title: "Inception",
      year: 2010,
      season: null,
      episode: null,
    });
    expect(guessRelease("Arrival (2016) [1080p].mp4").title).toBe("Arrival");
  });
  it("keeps plain names and leading years", () => {
    expect(guessRelease("my_lecture_video.webm").title).toBe("my lecture video");
    expect(guessRelease("2001.A.Space.Odyssey.1968.mkv")).toMatchObject({
      title: "2001 A Space Odyssey",
      year: 1968,
    });
  });
});
