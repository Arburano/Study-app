/** Два пристрої + конектор у пам'яті: повний цикл через справжні packages/db і packages/sync. */
import { createRepository, openStore, schema } from "@study/db";
import { createNodeExecutor } from "@study/db/testing";
import { SyncError, type SyncTransport, syncOnce } from "@study/sync";
import { describe, expect, it } from "vitest";
import { handleSync, markEdited, type ServerState } from "./core";

const KEY = "secret-key-for-tests-0123456789";

function server() {
  const state: ServerState = { seq: 0, tables: new Map() };
  let requests = 0;
  const transport: SyncTransport = {
    async send(request) {
      requests++;
      // JSON туди й назад, як через HTTP.
      return JSON.parse(
        JSON.stringify(handleSync(state, JSON.parse(JSON.stringify(request)), KEY)),
      );
    },
  };
  return { state, transport, requests: () => requests };
}

async function device(kind: string, start = 1_750_000_000_000) {
  let t = start;
  const store = await openStore(createNodeExecutor(), { deviceKind: kind, now: () => t });
  return {
    store,
    advance: (ms: number) => (t += ms),
    words: createRepository(store, schema.vocabWord),
    cards: createRepository(store, schema.srsCard),
    log: createRepository(store, schema.activityLog),
  };
}

describe("two devices through the GAS connector", () => {
  it("syncs inserts, updates, deletes and logs both ways", async () => {
    const srv = server();
    const pc = await device("pc");
    const phone = await device("android");

    const w = await pc.words.insert({ lemma: "look up", isPhrase: true, freqRank: 1984 });
    await pc.cards.insert({ wordId: w.id, due: 1_750_000_500_000, stability: 2.5 });
    await pc.log.insert({ kind: "video", minutes: 12.5, at: 1 });

    expect(await syncOnce(pc.store, srv.transport, { apiKey: KEY })).toMatchObject({
      pushed: 3,
      pulled: 0,
    });
    expect(await syncOnce(phone.store, srv.transport, { apiKey: KEY })).toMatchObject({
      pushed: 0,
      pulled: 3,
    });

    expect(await phone.words.get(w.id)).toEqual(w);
    expect((await phone.cards.list())[0]?.stability).toBe(2.5);
    expect((await phone.log.list())[0]?.minutes).toBe(12.5);

    phone.advance(60_000);
    await phone.words.update(w.id, { status: "known" });
    await phone.words.insert({ lemma: "2024-01-01" }); // не має стати датою
    await syncOnce(phone.store, srv.transport, { apiKey: KEY });

    pc.advance(120_000);
    const r = await syncOnce(pc.store, srv.transport, { apiKey: KEY });
    expect(r.pulled).toBe(2);
    expect((await pc.words.get(w.id))?.status).toBe("known");
    expect((await pc.words.list()).map((x) => x.lemma).sort()).toEqual(["2024-01-01", "look up"]);

    await pc.words.remove(w.id);
    await syncOnce(pc.store, srv.transport, { apiKey: KEY });
    await syncOnce(phone.store, srv.transport, { apiKey: KEY });
    expect(await phone.words.get(w.id)).toBeUndefined();

    // Повторна синхронізація без змін нічого не тягне.
    expect(await syncOnce(phone.store, srv.transport, { apiKey: KEY })).toMatchObject({
      pushed: 0,
      pulled: 0,
      rounds: 1,
    });
  });

  it("concurrent edits converge to the newest rev on both devices", async () => {
    const srv = server();
    const pc = await device("pc");
    const phone = await device("android");
    const w = await pc.words.insert({ lemma: "run" });
    await syncOnce(pc.store, srv.transport, { apiKey: KEY });
    await syncOnce(phone.store, srv.transport, { apiKey: KEY });

    pc.advance(1000);
    await pc.words.update(w.id, { status: "known" });
    phone.advance(5000);
    await phone.words.update(w.id, { status: "ignored" });

    await syncOnce(phone.store, srv.transport, { apiKey: KEY }); // новіша приходить першою
    await syncOnce(pc.store, srv.transport, { apiKey: KEY }); // старіша відхилена сервером
    await syncOnce(phone.store, srv.transport, { apiKey: KEY });
    expect((await pc.words.get(w.id))?.status).toBe("ignored");
    expect((await phone.words.get(w.id))?.status).toBe("ignored");
  });

  it("a manual edit in the sheet reaches every device", async () => {
    const srv = server();
    const pc = await device("pc");
    const w = await pc.words.insert({ lemma: "colour" });
    await syncOnce(pc.store, srv.transport, { apiKey: KEY });

    const t = srv.state.tables.get("vocab_word");
    if (!t) throw new Error("no table");
    const row = t.rows[0];
    if (!row) throw new Error("no row");
    row[t.headers.indexOf("lemma")] = "color";
    markEdited(srv.state, t, [0], 1_750_000_900_000);

    await syncOnce(pc.store, srv.transport, { apiKey: KEY });
    expect((await pc.words.get(w.id))?.lemma).toBe("color");
  });

  it("pushes the outbox in several rounds and keeps it on failure", async () => {
    const srv = server();
    const pc = await device("pc");
    for (let i = 0; i < 25; i++) await pc.words.insert({ lemma: `w${i}` });
    const r = await syncOnce(pc.store, srv.transport, { apiKey: KEY, batchSize: 10 });
    expect(r).toMatchObject({ pushed: 25, rounds: 3 });

    await pc.words.insert({ lemma: "pending" });
    await expect(syncOnce(pc.store, srv.transport, { apiKey: "wrong" })).rejects.toBeInstanceOf(
      SyncError,
    );
    const ok = await syncOnce(pc.store, srv.transport, { apiKey: KEY });
    expect(ok.pushed).toBe(1);
  });
});
