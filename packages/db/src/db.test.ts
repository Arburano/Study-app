import { describe, expect, it } from "vitest";
import {
  ackOutbox,
  applyRemote,
  collectOutbox,
  createRepository,
  getMeta,
  META,
  MIGRATIONS,
  migrate,
  openStore,
  pendingCount,
  schema,
} from "./index";
import { createNodeExecutor } from "./testing/nodeExecutor";

function fakeTime(start = 1_750_000_000_000) {
  let t = start;
  return { now: () => t, advance: (ms: number) => (t += ms) };
}

async function device(kind: string, time = fakeTime()) {
  const executor = createNodeExecutor();
  const store = await openStore(executor, { deviceKind: kind, now: time.now });
  return { store, time, words: createRepository(store, schema.vocabWord) };
}

describe("migrate", () => {
  it("is idempotent", async () => {
    const ex = createNodeExecutor();
    expect(await migrate(ex)).toEqual(MIGRATIONS.map((m) => m.name));
    expect(MIGRATIONS.length).toBeGreaterThan(1);
    expect(await migrate(ex)).toEqual([]);
  });
});

describe("openStore", () => {
  it("creates a stable device id", async () => {
    const ex = createNodeExecutor();
    const a = await openStore(ex, { deviceKind: "pc" });
    const b = await openStore(ex, { deviceKind: "pc" });
    expect(a.deviceId).toMatch(/^pc-[0-9a-f]{8}$/);
    expect(b.deviceId).toBe(a.deviceId);
  });

  it("restores the clock so revs never go backwards after restart", async () => {
    const ex = createNodeExecutor();
    const time = fakeTime();
    const s1 = await openStore(ex, { deviceKind: "pc", now: time.now });
    const w = await createRepository(s1, schema.vocabWord).insert({ lemma: "run" });
    time.advance(-60_000); // годинник системи відкотили
    const s2 = await openStore(ex, { deviceKind: "pc", now: time.now });
    const w2 = await createRepository(s2, schema.vocabWord).insert({ lemma: "go" });
    expect(w2.rev > w.rev).toBe(true);
  });
});

describe("repository", () => {
  it("fills service columns and writes outbox in the same transaction", async () => {
    const { store, words } = await device("pc");
    const w = await words.insert({ lemma: "give up", isPhrase: true });
    expect(w.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(w.deviceId).toBe(store.deviceId);
    expect(w.isDeleted).toBe(false);
    expect(w.isPhrase).toBe(true);
    expect(w.status).toBe("learning");
    expect(await pendingCount(store)).toBe(1);
    expect(await getMeta(store.db, META.hlc)).toBe(w.rev);
  });

  it("update bumps rev; remove is soft", async () => {
    const { store, words, time } = await device("pc");
    const w = await words.insert({ lemma: "run" });
    time.advance(10);
    const u = await words.update(w.id, { status: "known" });
    expect(u?.status).toBe("known");
    expect(u && u.rev > w.rev).toBe(true);
    expect(await words.remove(w.id)).toBe(true);
    expect(await words.get(w.id)).toBeUndefined();
    expect(await words.list()).toEqual([]);
    const raw = await store.db.select().from(schema.vocabWord).all();
    expect(raw).toHaveLength(1);
    expect(raw[0]?.isDeleted).toBe(true);
    expect(await pendingCount(store)).toBe(3);
  });

  it("refuses to patch service columns and to update append-only tables", async () => {
    const { store, words } = await device("pc");
    const w = await words.insert({ lemma: "run" });
    await expect(words.update(w.id, { rev: "x" } as never)).rejects.toThrow(/service column/);
    const log = createRepository(store, schema.activityLog);
    const a = await log.insert({ kind: "video", minutes: 5, at: 1 });
    await expect(log.update(a.id, { minutes: 6 })).rejects.toThrow(/append-only/);
  });

  it("returns undefined when updating a missing row", async () => {
    const { words } = await device("pc");
    expect(await words.update("nope", { status: "known" })).toBeUndefined();
  });

  it("rolls back the row when the outbox write fails", async () => {
    const { store, words } = await device("pc");
    await words.insert({ id: "fixed", lemma: "a" });
    await expect(words.insert({ id: "fixed", lemma: "b" })).rejects.toThrow();
    expect(await pendingCount(store)).toBe(1);
  });
});

describe("sync between two devices", () => {
  async function push(
    from: Awaited<ReturnType<typeof device>>,
    to: Awaited<ReturnType<typeof device>>,
  ) {
    const batch = await collectOutbox(from.store);
    // Імітуємо Google Sheets: усі значення стають рядками або числами.
    const viaSheets = batch.changes.map((c) => ({
      table: c.table,
      row: Object.fromEntries(
        Object.entries(c.row).map(([k, v]) => [
          k,
          typeof v === "boolean" ? String(v).toUpperCase() : (v ?? ""),
        ]),
      ),
    }));
    const result = await applyRemote(to.store, viaSheets);
    await ackOutbox(from.store, batch.upToSeq);
    return result;
  }

  it("collapses several changes of one row into its latest state", async () => {
    const pc = await device("pc");
    const w = await pc.words.insert({ lemma: "run" });
    await pc.words.update(w.id, { status: "known" });
    const batch = await collectOutbox(pc.store);
    expect(batch.changes).toHaveLength(1);
    expect(batch.changes[0]?.row.status).toBe("known");
    expect(batch.changes[0]?.row.is_deleted).toBe(false);
    await ackOutbox(pc.store, batch.upToSeq);
    expect(await pendingCount(pc.store)).toBe(0);
  });

  it("replicates inserts, keeps types and does not echo into outbox", async () => {
    const pc = await device("pc");
    const phone = await device("android");
    const w = await pc.words.insert({ lemma: "look up", isPhrase: true, freqRank: 1200 });
    expect(await push(pc, phone)).toEqual({ applied: 1, skipped: 0 });
    const copy = await phone.words.get(w.id);
    expect(copy).toEqual(w);
    expect(await pendingCount(phone.store)).toBe(0);
  });

  it("last write wins by rev, regardless of arrival order", async () => {
    const pc = await device("pc");
    const phone = await device("android");
    const w = await pc.words.insert({ lemma: "run" });
    await push(pc, phone);

    pc.time.advance(1000);
    await pc.words.update(w.id, { status: "known" });
    phone.time.advance(2000);
    await phone.words.update(w.id, { status: "ignored" }); // пізніша зміна

    await push(phone, pc);
    await push(pc, phone); // старіша зміна приходить останньою — не перезаписує
    expect((await pc.words.get(w.id))?.status).toBe("ignored");
    expect((await phone.words.get(w.id))?.status).toBe("ignored");
  });

  it("propagates soft deletes", async () => {
    const pc = await device("pc");
    const phone = await device("android");
    const w = await pc.words.insert({ lemma: "run" });
    await push(pc, phone);
    pc.time.advance(10);
    await pc.words.remove(w.id);
    await push(pc, phone);
    expect(await phone.words.get(w.id)).toBeUndefined();
  });

  it("append-only rows are inserted once", async () => {
    const pc = await device("pc");
    const phone = await device("android");
    const log = createRepository(pc.store, schema.activityLog);
    await log.insert({ kind: "video", minutes: 12.5, at: 1 });
    const batch = await collectOutbox(pc.store);
    await applyRemote(phone.store, batch.changes);
    await applyRemote(phone.store, batch.changes);
    const rows = await createRepository(phone.store, schema.activityLog).list();
    expect(rows).toHaveLength(1);
    expect(rows[0]?.minutes).toBe(12.5);
  });

  it("local edits after a pull get a newer rev than the pulled one", async () => {
    const pc = await device("pc", fakeTime(1_750_000_100_000)); // годинник ПК попереду
    const phone = await device("android");
    const w = await pc.words.insert({ lemma: "run" });
    await push(pc, phone);
    const u = await phone.words.update(w.id, { status: "known" });
    expect(u && u.rev > w.rev).toBe(true);
  });

  it("skips unknown tables and broken rows without failing the batch", async () => {
    const phone = await device("android");
    const res = await applyRemote(phone.store, [
      { table: "nope" as never, row: {} },
      { table: "vocab_word", row: { id: "x" } },
    ]);
    expect(res).toEqual({ applied: 0, skipped: 2 });
  });
});
