/// <reference types="vite/client" />

declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  /** `github` — збірка CI з підписаними оновленнями з GitHub Releases. */
  readonly VITE_UPDATES?: string;
  /** Інша адреса пакета словника (локальні тести); за замовчуванням — реліз `dict-en`. */
  readonly VITE_DICTIONARY_URL?: string;
}
