import type { SqlExecutor, SqlQuery, SqlResult } from "@study/db";
import type { Database, SqlValue } from "sql.js";
import wasmUrl from "sql.js/dist/sql-wasm.wasm?url";

/**
 * SQLite у браузері (sql.js, WebAssembly) — тільки для `pnpm dev:web` і Playwright.
 * База в пам'яті: перезавантаження сторінки починає з чистого аркуша.
 */
export async function openWebSql(): Promise<SqlExecutor> {
  const { default: initSqlJs } = await import("sql.js");
  const SQL = await initSqlJs({ locateFile: () => wasmUrl });
  const db: Database = new SQL.Database();
  db.run("PRAGMA foreign_keys = ON");

  const run = (q: SqlQuery): SqlResult => {
    const params = q.params.map((p) => (typeof p === "boolean" ? Number(p) : p)) as SqlValue[];
    if (q.method === "run") {
      db.run(q.sql, params);
      return { rows: [] };
    }
    const stmt = db.prepare(q.sql, params);
    const rows: unknown[][] = [];
    try {
      while (stmt.step()) {
        rows.push(stmt.get());
        if (q.method === "get") break;
      }
    } finally {
      stmt.free();
    }
    return { rows };
  };

  return {
    async execute(q) {
      return run(q);
    },
    async batch(queries) {
      db.run("BEGIN");
      try {
        const results = queries.map(run);
        db.run("COMMIT");
        return results;
      } catch (e) {
        db.run("ROLLBACK");
        throw e;
      }
    },
  };
}
