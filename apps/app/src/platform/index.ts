import { isTauri } from "@tauri-apps/api/core";
import { tauriPlatform } from "./tauri";
import type { Platform } from "./types";
import { webPlatform } from "./web";

/** Єдине місце, де застосунок дізнається, на чому працює. Фічі імпортують тільки `platform`. */
export const platform: Platform = isTauri() ? tauriPlatform : webPlatform;
export type {
  AppUpdate,
  CaptionTrack,
  HttpFetch,
  KeyValueStore,
  Platform,
  SecretStore,
  Updater,
  YouTubeTools,
} from "./types";
