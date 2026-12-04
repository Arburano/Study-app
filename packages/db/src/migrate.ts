import type { SqlExecutor } from "./executor";

// Міграції, згенеровані drizzle-kit, вбудовуються в бандл як текст.
const files = import.meta.glob("../migrations/*.sql", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export interface Migration {
  name: string;
  statements: string[];
}

export const MIGRATIONS: Migration[] = Object.entries(files)
  .map(([path, sql]) => ({
    name:
      path
        .split("/")
        .pop()
        ?.replace(/\.sql$/, "") ?? path,
    statements: sql
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter(Boolean),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

/** Застосовує нові міграції по одній, кожну — атомарно. Повертає імена застосованих. */
export async function migrate(
  executor: SqlExecutor,
  migrations: Migration[] = MIGRATIONS,
): Promise<string[]> {
  await executor.execute({
    sql: "CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at INTEGER NOT NULL)",
    params: [],
    method: "run",
  });
  const { rows } = await executor.execute({
    sql: "SELECT name FROM _migrations",
    params: [],
    method: "all",
  });
  const done = new Set(rows.map((r) => String(r[0])));
  const applied: string[] = [];
  for (const m of migrations) {
    if (done.has(m.name)) continue;
    await executor.batch([
      ...m.statements.map((sql) => ({ sql, params: [], method: "run" as const })),
      {
        sql: "INSERT INTO _migrations (name, applied_at) VALUES (?, ?)",
        params: [m.name, Date.now()],
        method: "run",
      },
    ]);
    applied.push(m.name);
  }
  return applied;
}
