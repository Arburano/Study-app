import { drizzle, type SqliteRemoteDatabase } from "drizzle-orm/sqlite-proxy";
import type { SqlExecutor, SqlMethod } from "./executor";
import * as schema from "./schema";

export type Database = SqliteRemoteDatabase<typeof schema>;

/** Drizzle поверх будь-якого SqlExecutor. */
export function createDatabase(executor: SqlExecutor): Database {
  return drizzle(
    async (sql, params, method) => {
      const { rows } = await executor.execute({ sql, params, method: method as SqlMethod });
      // для `get` Drizzle очікує один рядок (або undefined), для інших — масив рядків
      return { rows: method === "get" ? (rows[0] as unknown[]) : rows };
    },
    async (queries) => {
      const results = await executor.batch(
        queries.map((q) => ({ sql: q.sql, params: q.params, method: q.method as SqlMethod })),
      );
      return results.map((r, i) => ({
        rows: queries[i]?.method === "get" ? (r.rows[0] as unknown[]) : r.rows,
      }));
    },
    { schema },
  );
}
