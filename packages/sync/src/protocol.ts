/**
 * Протокол обміну з конектором Google Apps Script (services/gas-connector).
 * Один POST = відправка локальних змін + отримання чужих змін після курсора.
 * GAS не бачить заголовків запиту, тому ключ передається в тілі.
 */
import { z } from "zod";

export const PROTOCOL_VERSION = 1;

/** Рядок у форматі передачі: SQL-імена колонок → значення (у Sheets числа/рядки/булеві). */
export const wireRow = z.record(z.string(), z.unknown());

export const wireChange = z.object({
  table: z.string().min(1),
  row: wireRow,
});

export const syncRequest = z.object({
  v: z.literal(PROTOCOL_VERSION),
  apiKey: z.string().min(1),
  deviceId: z.string().min(1),
  /** Останній server_seq, який пристрій уже бачив. */
  cursor: z.number().int().nonnegative(),
  changes: z.array(wireChange).max(1000),
});

export const syncErrorCode = z.enum(["unauthorized", "bad_request", "busy", "version", "server"]);

export const syncResponse = z.discriminatedUnion("ok", [
  z.object({
    ok: z.literal(true),
    v: z.literal(PROTOCOL_VERSION),
    /** Новий курсор: найбільший server_seq серед відданих змін (або старий, якщо їх немає). */
    cursor: z.number().int().nonnegative(),
    changes: z.array(wireChange),
    /** Є ще зміни після cursor — треба повторити запит. */
    hasMore: z.boolean(),
    /** Скільки надісланих змін записано (решта — старіші за серверні, LWW). */
    accepted: z.number().int().nonnegative(),
  }),
  z.object({
    ok: z.literal(false),
    error: syncErrorCode,
    message: z.string().optional(),
  }),
]);

export type WireRow = z.infer<typeof wireRow>;
export type WireChangeDto = z.infer<typeof wireChange>;
export type SyncRequest = z.infer<typeof syncRequest>;
export type SyncResponse = z.infer<typeof syncResponse>;
export type SyncErrorCode = z.infer<typeof syncErrorCode>;
