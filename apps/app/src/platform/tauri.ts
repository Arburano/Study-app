import type { SqlExecutor, SqlQuery, SqlResult } from "@study/db";
import { invoke } from "@tauri-apps/api/core";
import { LazyStore } from "@tauri-apps/plugin-store";
import type { Platform } from "./types";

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
};
