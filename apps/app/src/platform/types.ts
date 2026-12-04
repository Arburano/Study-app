/** Простий key-value для налаштувань (не для секретів і не для навчальних даних — ті йдуть у SQLite). */
export interface KeyValueStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export interface Platform {
  kind: "web" | "tauri";
  kv: KeyValueStore;
}
