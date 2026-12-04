import { uuidv7 } from "@study/core";
import type { SQLiteColumn, SQLiteTable } from "drizzle-orm/sqlite-core";
import { syncOutbox } from "./schema";

/** Доступ до службових колонок будь-якої синхронізованої таблиці без втрати типів у викликачів. */
export const schemaTables = {
  syncOutbox,
  newId: (now: number) => uuidv7(now),
  idColumn: (table: SQLiteTable) => (table as unknown as { id: SQLiteColumn }).id,
  revColumn: (table: SQLiteTable) => (table as unknown as { rev: SQLiteColumn }).rev,
  isDeletedColumn: (table: SQLiteTable) =>
    (table as unknown as { isDeleted: SQLiteColumn }).isDeleted,
};
