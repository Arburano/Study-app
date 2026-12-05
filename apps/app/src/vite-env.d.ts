/// <reference types="vite/client" />

declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  /** `github` — збірка CI з підписаними оновленнями з GitHub Releases. */
  readonly VITE_UPDATES?: string;
}
