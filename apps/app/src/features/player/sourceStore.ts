import { type Cue, classifyMediaUrl, parseSubtitles } from "@study/core";
import { create } from "zustand";

/**
 * Вибране джерело для плеєра на час сесії. Поки без БД: локальний файл стає blob-URL
 * (працює і в браузері, і у WebView Tauri), пряме посилання — як є.
 * Каталог `media` / `media_episode` і відновлення позиції — наступні кроки етапу 1.
 */
export type VideoSource =
  | {
      kind: "file" | "hls";
      url: string;
      name: string /** blob-URL звільнити при заміні. */;
      revoke: boolean;
    }
  | { kind: "youtube"; youtubeId: string; start: number; name: string; revoke: false };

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
  /** false — посилання не розпізнано (не http(s)). */
  setVideoUrl: (url: string) => boolean;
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
    set({ video: { kind: "file", url: URL.createObjectURL(file), name: file.name, revoke: true } });
  },
  setVideoUrl: (input) => {
    const media = classifyMediaUrl(input);
    if (!media) return false;
    release(get().video);
    if (media.kind === "youtube") {
      set({
        video: {
          kind: "youtube",
          youtubeId: media.id,
          start: media.start,
          name: `YouTube · ${media.id}`,
          revoke: false,
        },
      });
    } else {
      const path = new URL(media.url).pathname.split("/").filter(Boolean);
      const name = decodeURIComponent(path.at(-1) ?? media.url);
      set({ video: { kind: media.kind, url: media.url, name, revoke: false } });
    }
    return true;
  },
  setSubtitleText: (name, text) => {
    const cues = parseSubtitles(text, name);
    if (cues.length > 0) set({ subtitles: { name, cues }, offsetMs: 0 });
    return cues.length;
  },
  setOffset: (offsetMs) => set({ offsetMs }),
}));

/** Посилання, яке плеєр уміє відкрити: файл, HLS (.m3u8) чи YouTube — лише http(s). */
export function isPlayableUrl(value: string): boolean {
  return classifyMediaUrl(value) !== null;
}
