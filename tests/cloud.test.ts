import assert from "node:assert/strict";
import { after, before, test } from "node:test";
process.env.SUPABASE_URL = "http://localhost:3291"; process.env.SUPABASE_SECRET_KEY = "sb_secret_prueba";
type Nube = { close(): void; stats: { choques: number }; rows: Map<string, { d: Record<string, unknown> | null }> };
let n: Nube, C: typeof import("../src/server/cloud"), A: typeof import("../src/domain/asks"), k = 0;
const ctx = () => ({ now: Date.now(), id: () => `x${++k}`, code: () => "1" });
before(async () => { const { nube } = await import("./nube.mjs" as string); n = await nube(3291); C = await import("../src/server/cloud"); A = await import("../src/domain/asks"); });
after(() => n.close());
test("dos servidores a la vez no pierden ningún pedido", async () => {
  const s = [new C.CloudStore(), new C.CloudStore(), new C.CloudStore()];
  await Promise.all(Array.from({ length: 24 }, (_, i) => new Promise((r) => setTimeout(r, i * 12)).then(() => s[i % 3].mutate((db, c) => A.addAsk(db, c, { who: "pepe", item: i % 2 ? "Teclado" : "Mouse" }, `fan${i}`), ctx))));
  for (const x of s) { const db = await x.read(); assert.equal(db.asks.length, 2); assert.equal(db.asks.reduce((a, b) => a + b.fans.length, 0), 24); }
  assert.ok(n.stats.choques > 0, "la prueba tiene que provocar choques");
});
test("un error de validación no guarda nada y se borra de verdad", async () => {
  const a = new C.CloudStore(), b = new C.CloudStore();
  await assert.rejects(a.mutate((db, c) => A.addAsk(db, c, { who: "pepe", item: "Mouse" }, "fan0"), ctx), /Ya se lo pediste/);
  await a.mutate((db) => { db.media.push({ id: "f1", owner: "u", private: false, mime: "image/png", data: "QUJD" }); }, ctx);
  assert.equal((await b.read()).media[0].data, ""); await b.mutate((db) => { db.media[0].owner = "otro"; }, ctx); assert.equal(await a.photo("f1"), "QUJD"); assert.equal((await a.read()).media[0].owner, "otro");
  await b.mutate((db) => { db.asks = []; db.media = []; }, ctx); assert.equal((await a.read()).asks.length, 0); assert.ok([...n.rows.values()].every((r) => r.d === null)); assert.equal(await a.photo("f1"), "");
});
test("los avisos quedan del más nuevo al más viejo", async () => { const a = new C.CloudStore(), b = new C.CloudStore(); for (let i = 1; i <= 3; i++) await a.mutate((db) => { db.notices.unshift({ id: `n${i}`, handle: "p", text: "", href: "", at: i, read: false }); }, ctx); assert.deepEqual((await b.read()).notices.map((x) => x.id), ["n3", "n2", "n1"]); });
