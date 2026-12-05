import type { SqlExecutor } from "@study/db";
import type { Platform } from "./types";
import { openWebSql } from "./webSql";

let sql: Promise<SqlExecutor> | undefined;

/** Mock-платформа для браузера (`pnpm dev:web`) і Playwright. */
export const webPlatform: Platform = {
  kind: "web",
  deviceKind: "web",
  kv: {
    async get(key) {
      return localStorage.getItem(key);
    },
    async set(key, value) {
      localStorage.setItem(key, value);
    },
    async remove(key) {
      localStorage.removeItem(key);
    },
  },
  // Mock: у браузері немає системного сховища; сесійне — щоб ключ не жив довше вкладки.
  secrets: {
    async get(key) {
      return sessionStorage.getItem(`secret:${key}`);
    },
    async set(key, value) {
      if (value === null) sessionStorage.removeItem(`secret:${key}`);
      else sessionStorage.setItem(`secret:${key}`, value);
    },
  },
  openSql() {
    sql ??= openWebSql();
    return sql;
  },
  async setFullscreen(on) {
    if (on && !document.fullscreenElement) {
      await document.documentElement.requestFullscreen().catch(() => undefined);
    } else if (!on && document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
    }
  },
  onFullscreenChange(cb) {
    const fn = () => cb(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", fn);
    return () => document.removeEventListener("fullscreenchange", fn);
  },
  // У браузері оновлюється сам сайт — кнопки немає.
  updater: {
    mode: null,
    currentVersion: async () => __APP_VERSION__,
    check: async () => null,
    install: async () => undefined,
  },
  youtube: {
    available: false,
    toolVersion: async () => null,
    installTool: () => Promise.reject(new Error("unavailable")),
    captions: () => Promise.reject(new Error("unavailable")),
    caption: () => Promise.reject(new Error("unavailable")),
  },
  // Браузер: звичайний fetch (сервіси без CORS-заголовків тут не відповідять — це очікувано).
  fetch: (url, init) => window.fetch(url, init),
};
