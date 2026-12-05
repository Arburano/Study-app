/**
 * Розпізнавання посилання на відео: YouTube, потік HLS (.m3u8) чи прямий файл.
 * Лише http(s); інші схеми (javascript:, file:, data:) відкидаються.
 */
export type MediaUrl =
  | { kind: "youtube"; id: string /** Початок із `t=` / `start=`, секунди. */; start: number }
  | { kind: "hls"; url: string }
  | { kind: "file"; url: string };

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const YT_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

/** `90`, `90s`, `1m30s`, `1h2m3s` → секунди; інше — 0. */
export function parseStartTime(value: string | null): number {
  if (!value) return 0;
  if (/^\d+$/.test(value)) return Number(value);
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(value);
  if (!m || value === "") return 0;
  const [, h = "0", min = "0", s = "0"] = m;
  return Number(h) * 3600 + Number(min) * 60 + Number(s);
}

export function youTubeId(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  let id: string | null = null;
  if (host === "youtu.be") {
    id = url.pathname.split("/")[1] ?? null;
  } else if (YT_HOSTS.has(host)) {
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "watch") id = url.searchParams.get("v");
    else if (["embed", "shorts", "live", "v"].includes(parts[0] ?? "")) id = parts[1] ?? null;
  }
  return id && YT_ID.test(id) ? id : null;
}

export function classifyMediaUrl(input: string): MediaUrl | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const id = youTubeId(url);
  if (id) {
    const start = parseStartTime(url.searchParams.get("t") ?? url.searchParams.get("start"));
    return { kind: "youtube", id, start };
  }
  if (url.pathname.toLowerCase().endsWith(".m3u8")) return { kind: "hls", url: url.href };
  return { kind: "file", url: url.href };
}
