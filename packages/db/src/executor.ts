/**
 * Транспорт SQL до справжньої SQLite. Реалізації:
 *  - Tauri: Rust-команди `db_execute` / `db_batch` (apps/app/src/platform/tauri.ts);
 *  - браузер (dev:web): sql.js у пам'яті;
 *  - тести: node:sqlite (src/testing/nodeExecutor.ts).
 * Рядки повертаються масивами значень у порядку колонок (формат Drizzle sqlite-proxy).
 */
export type SqlMethod = "run" | "all" | "get" | "values";

export interface SqlQuery {
  sql: string;
  params: unknown[];
  method: SqlMethod;
}

export interface SqlResult {
  rows: unknown[][];
}

export interface SqlExecutor {
  execute(query: SqlQuery): Promise<SqlResult>;
  /** Усі запити — в одній транзакції; помилка відкочує всі. */
  batch(queries: SqlQuery[]): Promise<SqlResult[]>;
}
