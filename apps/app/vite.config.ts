import { readFileSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as {
  version: string;
};
// Tauri CLI підставляє TAURI_DEV_HOST під час `tauri android dev` (телефон звертається до ПК по мережі).
const host = process.env.TAURI_DEV_HOST;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // CI підставляє номер збірки (APP_VERSION) — той самий, що й у tauri.conf.json релізу.
  define: { __APP_VERSION__: JSON.stringify(process.env.APP_VERSION || pkg.version) },
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host ? { protocol: "ws", host, port: 1421 } : undefined,
    watch: { ignored: ["**/src-tauri/**"] },
  },
  envPrefix: ["VITE_", "TAURI_ENV_"],
  build: {
    // WebView2 (Windows) — Chromium; Android WebView — Chromium; WebKitGTK (Linux) — Safari 16-рівень.
    target: ["chrome111", "safari16"],
    sourcemap: Boolean(process.env.TAURI_ENV_DEBUG),
  },
});
