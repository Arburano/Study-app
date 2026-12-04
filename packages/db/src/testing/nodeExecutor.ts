import { DatabaseSync } from "node:sqlite";
import type { SqlExecutor, SqlQuery, SqlResult } from "../executor";

/** SqlExecutor на вбудованому в Node SQLite — для тестів (той самий рушій, що й у застосунку). */
export function createNodeExecutor(path = ":memory:"): SqlExecutor & { close(): void } {
  const db = new DatabaseSync(path);
  db.exec("PRAGMA foreign_keys = ON");

  const run = (q: SqlQuery): SqlResult => {
    const stmt = db.prepare(q.sql);
    const params = q.params.map((p) => (typeof p === "boolean" ? Number(p) : p)) as never[];
    if (q.method === "run") {
      stmt.run(...params);
      return { rows: [] };
    }
    stmt.setReturnArrays(true);
    const rows = stmt.all(...params) as unknown as unknown[][];
    return { rows: q.method === "get" ? rows.slice(0, 1) : rows };
  };

  return {
    async execute(q) {
      return run(q);
    },
    async batch(queries) {
      db.exec("BEGIN");
      try {
        const results = queries.map(run);
        db.exec("COMMIT");
        return results;
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
    close: () => db.close(),
  };
}
