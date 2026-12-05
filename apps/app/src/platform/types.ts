import type { SqlExecutor } from "@study/db";

/** Простий key-value для налаштувань (не для секретів і не для навчальних даних — ті йдуть у SQLite). */
export interface KeyValueStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

/** Ключі API тощо. Ніколи не потрапляють у SQLite, логи чи синхронізацію. */
export interface SecretStore {
  get(key: string): Promise<string | null>;
  /** null — видалити. */
  set(key: string, value: string | null): Promise<void>;
}

export interface Platform {
  kind: "web" | "tauri";
  /** Префікс device_id: `pc`, `android`, `web`. */
  deviceKind: "pc" | "android" | "web";
  kv: KeyValueStore;
  secrets: SecretStore;
  /** Транспорт до локальної SQLite (відкривається ліниво, один раз). */
  openSql(): Promise<SqlExecutor>;
  /** Повноекранний режим вікна (плеєр). У браузері — Fullscreen API документа. */
  setFullscreen(on: boolean): Promise<void>;
  /** Підписка на вихід/вхід у повний екран ззовні (Esc у браузері, системні жести). */
  onFullscreenChange(cb: (on: boolean) => void): () => void;
}
