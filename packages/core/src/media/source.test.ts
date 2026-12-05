import { describe, expect, it } from "vitest";
import { classifyMediaUrl, parseStartTime } from "./index";

describe("classifyMediaUrl", () => {
  it("recognises YouTube links in all common forms", () => {
    const id = "aqz-KE-bpKQ";
    for (const url of [
      `https://www.youtube.com/watch?v=${id}`,
      `https://m.youtube.com/watch?feature=share&v=${id}`,
      `https://youtu.be/${id}`,
      `https://www.youtube.com/shorts/${id}`,
      `https://www.youtube.com/embed/${id}`,
      `https://www.youtube-nocookie.com/embed/${id}`,
      `https://www.youtube.com/live/${id}?si=x`,
    ]) {
      expect(classifyMediaUrl(url)).toEqual({ kind: "youtube", id, start: 0 });
    }
    expect(classifyMediaUrl(`https://youtu.be/${id}?t=1m30s`)).toEqual({
      kind: "youtube",
      id,
      start: 90,
    });
  });
  it("rejects malformed ids and foreign hosts", () => {
    expect(classifyMediaUrl("https://www.youtube.com/watch?v=short")?.kind).toBe("file");
    expect(classifyMediaUrl("https://notyoutube.com/watch?v=aqz-KE-bpKQ")?.kind).toBe("file");
  });
  it("detects HLS and plain files", () => {
    expect(classifyMediaUrl("https://cdn.example.com/a/master.M3U8?token=1")).toEqual({
      kind: "hls",
      url: "https://cdn.example.com/a/master.M3U8?token=1",
    });
    expect(classifyMediaUrl(" http://nas.local/ep01.mp4 ")).toEqual({
      kind: "file",
      url: "http://nas.local/ep01.mp4",
    });
  });
  it("allows only http(s)", () => {
    expect(classifyMediaUrl("javascript:alert(1)")).toBeNull();
    expect(classifyMediaUrl("file:///etc/passwd")).toBeNull();
    expect(classifyMediaUrl("not a url")).toBeNull();
  });
});

describe("parseStartTime", () => {
  it("parses seconds and h/m/s forms", () => {
    expect(parseStartTime("75")).toBe(75);
    expect(parseStartTime("1h2m3s")).toBe(3723);
    expect(parseStartTime("45s")).toBe(45);
    expect(parseStartTime("abc")).toBe(0);
    expect(parseStartTime(null)).toBe(0);
  });
});
