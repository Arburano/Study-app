import type { Platform } from "./types";

/** Mock-платформа для браузера (`pnpm dev:web`) і Playwright. */
export const webPlatform: Platform = {
  kind: "web",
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
};
