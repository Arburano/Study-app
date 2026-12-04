import { asc, inArray, lte, sql } from "drizzle-orm";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";
import { syncOutbox } from "./schema";
import { schemaTables } from "./schemaTables";
import { type LocalStore, META, setMetaQuery } from "./store";
import {
  columnsBySqlName,
  fromWireRow,
  isSyncedTableName,
  SYNCED_TABLES,
  type SyncedTableName,
  toWireRow,
} from "./tables";

/** Одна зміна рядка в форматі передачі: SQL-імена колонок, повний стан рядка. */
export interface WireChange {
  table: SyncedTableName;
  row: Record<string, unknown>;
}

export interface OutboxBatch {
  /** Найбільший seq у пачці — передати в ackOutbox після успішної відправки. */
  upToSeq: number;
  changes: WireChange[];
}

/**
 * Зібрати локальні зміни для відправки. Кілька змін одного рядка згортаються в одну —
 * відправляється поточний стан рядка (з останнім rev).
 */
export async function collectOutbox(store: LocalStore, limit = 500): Promise<OutboxBatch> {
  const { db } = store;
  const entries = await db
    .select()
    .from(syncOutbox)
    .orderBy(asc(syncOutbox.seq))
    .limit(limit)
    .all();
  if (entries.length === 0) return { upToSeq: 0, changes: [] };

  const idsByTable = new Map<SyncedTableName, Set<string>>();
  for (const e of entries) {
    if (!isSyncedTableName(e.tableName)) continue;
    const ids = idsByTable.get(e.tableName) ?? new Set<string>();
    ids.add(e.rowId);
    idsByTable.set(e.tableName, ids);
  }

  const changes: WireChange[] = [];
  for (const [name, ids] of idsByTable) {
    const table = SYNCED_TABLES[name].table as SQLiteTable;
    const rows = await db
      .select()
      .from(table)
      .where(inArray(schemaTables.idColumn(table), [...ids]))
      .all();
    for (const row of rows) {
      changes.push({ table: name, row: toWireRow(table, row as Record<string, unknown>) });
    }
  }
  return { upToSeq: entries[entries.length - 1]?.seq ?? 0, changes };
}

/** Прибрати з черги відправлені зміни (sync_outbox локальна, тож фізичне видалення). */
export async function ackOutbox(store: LocalStore, upToSeq: number): Promise<void> {
  await store.db.delete(syncOutbox).where(lte(syncOutbox.seq, upToSeq));
}

export async function pendingCount(store: LocalStore): Promise<number> {
  const row = await store.db.select({ n: sql<number>`count(*)` }).from(syncOutbox).get();
  return Number(row?.n ?? 0);
}

export interface ApplyResult {
  applied: number;
  skipped: number;
}

/**
 * Застосувати зміни з сервера. LWW: рядок перезаписується, лише якщо його rev новіший за локальний;
 * append-only — вставка без оновлення. В outbox нічого не пишеться (це не локальні зміни).
 * Усе — в одній транзакції разом зі станом годинника.
 */
export async function applyRemote(store: LocalStore, changes: WireChange[]): Promise<ApplyResult> {
  const { db } = store;
  const queries = [];
  let skipped = 0;
  for (const change of changes) {
    if (!isSyncedTableName(change.table)) {
      skipped++;
      continue;
    }
    const { table, mode } = SYNCED_TABLES[change.table];
    let values: Record<string, unknown>;
    try {
      values = fromWireRow(table, change.row);
      store.clock.receive(String(values.rev));
    } catch {
      skipped++; // пошкоджений рядок або годинник далеко в майбутньому — не ламаємо всю пачку
      continue;
    }
    const insert = db.insert(table).values(values as never);
    if (mode === "append") {
      queries.push(insert.onConflictDoNothing());
      continue;
    }
    const set: Record<string, unknown> = {};
    for (const [name, { key }] of columnsBySqlName(table)) {
      if (name !== "id") set[key] = sql.raw(`excluded."${name}"`);
    }
    queries.push(
      insert.onConflictDoUpdate({
        target: schemaTables.idColumn(table),
        set,
        setWhere: sql`excluded."rev" > ${schemaTables.revColumn(table)}`,
      }),
    );
  }
  if (queries.length === 0) return { applied: 0, skipped };
  // Годинник уже врахував чужі rev — зберігаємо, щоб після перезапуску не відкотитись назад.
  const hlc = store.clock.tick();
  await db.batch([...(queries as [never, ...never[]]), setMetaQuery(db, META.hlc, hlc)]);
  return { applied: queries.length, skipped };
}
