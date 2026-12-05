import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { platform } from "../../platform";
import type { Locale } from "../i18n/types";

export type ThemePreference = "dark" | "light" | "system";
/** Мова перекладу в інспекторі слова: українська або англійські тлумачення. */
export type TranslationLang = "uk" | "en";

/** Позиція субтитрів на весь екран: центр нижнього краю «пігулки», % від сцени. */
export interface SubtitlePosition {
  x: number;
  y: number;
}
export const DEFAULT_SUBTITLE_POSITION: SubtitlePosition = { x: 50, y: 90 };

export interface SettingsState {
  uiLocale: Locale;
  translationLang: TranslationLang;
  theme: ThemePreference;
  setUiLocale: (locale: Locale) => void;
  setTranslationLang: (lang: TranslationLang) => void;
  setTheme: (theme: ThemePreference) => void;
  /** Плеєр: автопауза після кожної репліки. */
  autopause: boolean;
  setAutopause: (on: boolean) => void;
  subtitlePosition: SubtitlePosition;
  setSubtitlePosition: (pos: SubtitlePosition) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      uiLocale: "uk",
      translationLang: "uk",
      theme: "dark",
      setUiLocale: (uiLocale) => set({ uiLocale }),
      setTranslationLang: (translationLang) => set({ translationLang }),
      setTheme: (theme) => set({ theme }),
      autopause: false,
      setAutopause: (autopause) => set({ autopause }),
      subtitlePosition: DEFAULT_SUBTITLE_POSITION,
      setSubtitlePosition: (subtitlePosition) => set({ subtitlePosition }),
    }),
    {
      name: "settings",
      version: 1,
      storage: createJSONStorage(() => ({
        getItem: (key) => platform.kv.get(key),
        setItem: (key, value) => platform.kv.set(key, value),
        removeItem: (key) => platform.kv.remove(key),
      })),
      partialize: ({ uiLocale, translationLang, theme, autopause, subtitlePosition }) => ({
        uiLocale,
        translationLang,
        theme,
        autopause,
        subtitlePosition,
      }),
    },
  ),
);
