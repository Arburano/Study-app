import { type Cue, parseSubtitles } from "@study/core";
import { create } from "zustand";

/**
 * Вибране джерело для плеєра на час сесії. Поки без БД: локальний файл стає blob-URL
 * (працює і в браузері, і у WebView Tauri), пряме посилання — як є.
 * Каталог `media` / `media_episode` і відновлення позиції — наступні кроки етапу 1.
 */
export interface VideoSource {
  url: string;
  name: string;
  /** blob-URL треба звільнити при заміні. */
  revoke: boolean;
}

export interface SubtitleTrack {
  name: string;
  cues: Cue[];
}

interface PlayerSourceState {
  video: VideoSource | null;
  subtitles: SubtitleTrack | null;
  /** Ручне зміщення субтитрів, мс (+ — пізніше). */
  offsetMs: number;
  setVideoFile: (file: File) => void;
  setVideoUrl: (url: string) => void;
  /** Повертає кількість реплік (0 — файл не розпізнано, трек не змінюється). */
  setSubtitleText: (name: string, text: string) => number;
  setOffset: (ms: number) => void;
}

function release(video: VideoSource | null) {
  if (video?.revoke) URL.revokeObjectURL(video.url);
}

export const usePlayerSource = create<PlayerSourceState>((set, get) => ({
  video: null,
  subtitles: null,
  offsetMs: 0,
  setVideoFile: (file) => {
    release(get().video);
    set({ video: { url: URL.createObjectURL(file), name: file.name, revoke: true } });
  },
  setVideoUrl: (url) => {
    release(get().video);
    const name = decodeURIComponent(new URL(url).pathname.split("/").pop() || url);
    set({ video: { url, name, revoke: false } });
  },
  setSubtitleText: (name, text) => {
    const cues = parseSubtitles(text, name);
    if (cues.length > 0) set({ subtitles: { name, cues }, offsetMs: 0 });
    return cues.length;
  },
  setOffset: (offsetMs) => set({ offsetMs }),
}));

/** Пряме посилання на відео: лише http(s). HLS (.m3u8) — наступний крок (hls.js). */
export function isPlayableUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
