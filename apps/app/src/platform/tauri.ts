import type { SqlExecutor, SqlQuery, SqlResult } from "@study/db";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { fetch as httpFetch } from "@tauri-apps/plugin-http";
import { LazyStore } from "@tauri-apps/plugin-store";
import type { CaptionTrack, Platform } from "./types";
import { tauriUpdater } from "./updater";

// Файл у app_data_dir; автозбереження з дебаунсом 100 мс (типова поведінка плагіна).
const store = new LazyStore("settings.json");

/** SQLite у Rust (src-tauri/src/db.rs): одне з'єднання, batch — транзакція. */
const sql: SqlExecutor = {
  execute: (query: SqlQuery) => invoke<SqlResult>("db_execute", { query }),
  batch: (queries: SqlQuery[]) => invoke<SqlResult[]>("db_batch", { queries }),
};

export const tauriPlatform: Platform = {
  kind: "tauri",
  deviceKind: /android/i.test(navigator.userAgent) ? "android" : "pc",
  kv: {
    async get(key) {
      return (await store.get<string>(key)) ?? null;
    },
    async set(key, value) {
      await store.set(key, value);
    },
    async remove(key) {
      await store.delete(key);
    },
  },
  secrets: {
    get: (key) => invoke<string | null>("secret_get", { key }),
    set: (key, value) => invoke<void>("secret_set", { key, value }),
  },
  openSql: async () => sql,
  // Вікно, а не елемент: Fullscreen API у WebView не розгортає саме вікно на весь екран.
  setFullscreen: (on) => getCurrentWindow().setFullscreen(on),
  onFullscreenChange: (cb) => {
    let unlisten: (() => void) | undefined;
    let closed = false;
    const win = getCurrentWindow();
    void win
      .onResized(async () => cb(await win.isFullscreen()))
      .then((off) => {
        if (closed) off();
        else unlisten = off;
      });
    return () => {
      closed = true;
      unlisten?.();
    };
  },
  updater: tauriUpdater,
  // yt-dlp — лише ПК (src-tauri/src/ytdlp.rs); на Android команд немає.
  youtube: {
    available: !/android/i.test(navigator.userAgent),
    toolVersion: () => invoke<string | null>("ytdlp_version"),
    installTool: () => invoke<string>("ytdlp_install"),
    captions: (id) => invoke<CaptionTrack[]>("youtube_captions", { id }),
    caption: (id, lang, auto) => invoke<string>("youtube_caption", { id, lang, auto }),
  },
  fetch: (url, init) => httpFetch(url, init),
};
