/**
 * Парсери субтитрів SRT / WebVTT / ASS у спільний формат реплік.
 * Вхід — недовірений текст: теги прибираються, HTML не інтерпретується.
 */
export interface Cue {
  /** Порядковий номер у файлі після сортування (0…). */
  index: number;
  start: number; // мс
  end: number; // мс
  /** Чистий текст репліки; рядки — через `\n`. */
  text: string;
}

export type SubtitleFormat = "srt" | "vtt" | "ass";

const TIME = /(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/;

/** `00:01:02,345` / `01:02.345` / `0:01:02.34` (ASS — сотні) → мс. */
export function parseTimestamp(value: string): number | null {
  const m = TIME.exec(value.trim());
  if (!m) return null;
  const [, h = "0", min = "0", s = "0", frac = "0"] = m;
  const ms = Number(frac.padEnd(3, "0"));
  return ((Number(h) * 60 + Number(min)) * 60 + Number(s)) * 1000 + ms;
}

/** Прибрати HTML/VTT-теги (`<i>`, `<c.yellow>`, `<00:01.000>`) і сутності. */
function cleanMarkup(text: string): string {
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((l) => l.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

function finish(raw: Omit<Cue, "index">[]): Cue[] {
  return raw
    .filter((c) => c.text && c.end > c.start)
    .sort((a, b) => a.start - b.start || a.end - b.end)
    .map((c, index) => ({ ...c, index }));
}

function normalizeNewlines(input: string): string {
  return input.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
}

/** SRT і WebVTT мають однакову структуру блоків: [id] / час --> час [налаштування] / текст. */
function parseBlocks(input: string): Omit<Cue, "index">[] {
  const cues: Omit<Cue, "index">[] = [];
  for (const block of normalizeNewlines(input).split(/\n{2,}/)) {
    const lines = block.split("\n");
    const timingAt = lines.findIndex((l) => l.includes("-->"));
    if (timingAt < 0) continue; // заголовок WEBVTT, NOTE, STYLE, REGION
    const [from = "", to = ""] = (lines[timingAt] as string).split("-->");
    const start = parseTimestamp(from);
    // після часу кінця у VTT можуть бути налаштування позиції — беремо перше слово
    const end = parseTimestamp(to.trim().split(/\s+/)[0] ?? "");
    if (start === null || end === null) continue;
    cues.push({ start, end, text: cleanMarkup(lines.slice(timingAt + 1).join("\n")) });
  }
  return cues;
}

export function parseSrt(input: string): Cue[] {
  return finish(parseBlocks(input));
}

export function parseVtt(input: string): Cue[] {
  return finish(parseBlocks(input));
}

/** ASS/SSA: рядки `Dialogue:` секції [Events] за порядком полів із `Format:`. */
export function parseAss(input: string): Cue[] {
  const cues: Omit<Cue, "index">[] = [];
  let fields: string[] = [];
  let inEvents = false;
  for (const line of normalizeNewlines(input).split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("[")) {
      inEvents = trimmed.toLowerCase() === "[events]";
      continue;
    }
    if (!inEvents) continue;
    if (trimmed.startsWith("Format:")) {
      fields = trimmed
        .slice(7)
        .split(",")
        .map((f) => f.trim().toLowerCase());
      continue;
    }
    if (!trimmed.startsWith("Dialogue:") || fields.length === 0) continue;
    // Текст — останнє поле, може містити коми.
    const parts = trimmed.slice(9).split(",");
    const values = [
      ...parts.slice(0, fields.length - 1),
      parts.slice(fields.length - 1).join(","),
    ].map((v) => v.trim());
    const get = (name: string) => values[fields.indexOf(name)] ?? "";
    const start = parseTimestamp(get("start"));
    const end = parseTimestamp(get("end"));
    if (start === null || end === null) continue;
    const text = get("text")
      .replace(/\{[^}]*\}/g, "") // теги стилю {\i1}
      .replace(/\\[Nn]/g, "\n")
      .replace(/\\h/g, " ");
    cues.push({ start, end, text: cleanMarkup(text) });
  }
  return finish(cues);
}

/** Формат за розширенням файлу або вмістом. */
export function detectFormat(input: string, filename?: string): SubtitleFormat {
  const ext = filename?.toLowerCase().split(".").pop();
  if (ext === "vtt") return "vtt";
  if (ext === "ass" || ext === "ssa") return "ass";
  if (ext === "srt") return "srt";
  const head = normalizeNewlines(input).trimStart().slice(0, 200);
  if (head.startsWith("WEBVTT")) return "vtt";
  if (/^\[Script Info\]/i.test(head)) return "ass";
  return "srt";
}

export function parseSubtitles(input: string, filename?: string): Cue[] {
  switch (detectFormat(input, filename)) {
    case "vtt":
      return parseVtt(input);
    case "ass":
      return parseAss(input);
    case "srt":
      return parseSrt(input);
  }
}
