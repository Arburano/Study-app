import { LazyStore } from "@tauri-apps/plugin-store";
import type { Platform } from "./types";

// Файл у app_data_dir; автозбереження з дебаунсом 100 мс (типова поведінка плагіна).
const store = new LazyStore("settings.json");

export const tauriPlatform: Platform = {
  kind: "tauri",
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
};
