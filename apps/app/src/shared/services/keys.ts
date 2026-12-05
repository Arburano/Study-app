import { platform } from "../../platform";

/**
 * Ключі зовнішніх сервісів (docs/ARCHITECTURE.md §9): лише `platform.secrets`, ніколи в БД,
 * логах чи синхронізації. Вводяться в Налаштуваннях, читаються плеєром.
 */
export const SERVICE_KEYS = {
  /** TMDB: API Read Access Token (themoviedb.org → Settings → API). */
  tmdb: "tmdb_read_token",
  /** Wyzie Subs: безкоштовний ключ з sub.wyzie.io/redeem. */
  wyzie: "wyzie_api_key",
} as const;

export type ServiceKey = keyof typeof SERVICE_KEYS;

export const getServiceKey = (key: ServiceKey) => platform.secrets.get(SERVICE_KEYS[key]);

export const setServiceKey = (key: ServiceKey, value: string | null) =>
  platform.secrets.set(SERVICE_KEYS[key], value?.trim() || null);
