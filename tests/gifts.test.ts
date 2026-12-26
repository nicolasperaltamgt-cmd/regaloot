import assert from "node:assert/strict";
import { test } from "node:test";
import * as G from "../src/domain/gifts";
import { answer } from "../src/domain/asks";
import { blank } from "../src/server/seed";
import type { DB } from "../src/domain/types";
const T = 1_800_000_000_000; let k = 0;
const c = (now = T) => ({ now, id: () => `i${++k}`, code: () => "123456" });
const base = (): DB => { const db = blank(T); db.creators.push({ handle: "pepe", name: "Pepe", socials: {}, pickup: { who: "Pepe Prueba", branch: "Sucursal de prueba" } } as never); db.asks.push({ id: "a1", handle: "pepe", item: "Mouse", fans: [], own: true, status: "quiere", hidden: false, at: T }); G.setPrice(db, c(), { id: "a1", cost: 8000, price: 10000, loss: false }, "eq"); return db; };
const go = (db: DB, now = T, price = 10000) => G.start(db, c(now), { id: "a1", handle: "pepe", price, name: "Ana", message: "" }, `t${++k}`);
const pay = (ref: string, id = "1", x = {}) => ({ id, ref, status: "approved", amount: 10000, currency: "ARS", test: false, ...x });
test("no se puede vender sin verificar, sin sucursal, sin precio o con el precio vencido", () => {
  for (const f of [(d: DB) => { d.creators[0].proof = "x"; }, (d: DB) => { delete d.creators[0].pickup; }, (d: DB) => { delete d.asks[0].price; }, (d: DB) => { d.creators[0].suspended = true; }, (d: DB) => { d.asks[0].status = "no"; }]) { const db = base(); f(db); assert.throws(() => go(db)); }
  assert.throws(() => go(base(), T + 8 * 864e5)); assert.throws(() => go(base(), T, 1), /precio cambió/);
});
test("un precio con pérdida necesita autorización", () => { const db = base(); assert.throws(() => G.setPrice(db, c(), { id: "a1", cost: 10000, price: 10000, loss: false }, "eq"), /perdés/); G.setPrice(db, c(), { id: "a1", cost: 10000, price: 10000, loss: true }, "eq"); assert.match(db.audit[0].action, /pérdida/); });
test("la reserva dura 30 minutos", () => { const db = base(); go(db); assert.throws(() => go(db, T + 60_000), /Otra persona/); go(db, T + G.RESERVE + 1); });
test("pago correcto una sola vez, aunque llegue repetido", () => { const db = base(), g = go(db); for (let i = 0; i < 3; i++) assert.deepEqual(G.applyPay(db, c(), pay(g.id)), {}); assert.equal(g.state, "pagado"); assert.equal(db.notices.length, 1); assert.equal(G.board(db, "pepe", T, "test")[0].given, true); assert.throws(() => answer(db, "pepe", "a1", "no")); });
test("monto menor, otra moneda, pago doble y pago tarde se devuelven", () => {
  let db = base(), g = go(db); assert.deepEqual(G.applyPay(db, c(), pay(g.id, "1", { amount: 9999 })), { refund: "1" }); assert.equal(g.state, "pendiente"); assert.deepEqual(G.applyPay(db, c(), pay(g.id, "2", { currency: "USD" })), { refund: "2" });
  G.applyPay(db, c(), pay(g.id, "3")); assert.deepEqual(G.applyPay(db, c(), pay(g.id, "4")), { refund: "4" }); assert.equal(g.state, "pagado");
  db = base(); g = go(db); const h = go(db, T + G.RESERVE + 1); G.applyPay(db, c(), pay(h.id, "5")); assert.deepEqual(G.applyPay(db, c(), pay(g.id, "6")), { refund: "6" }); assert.equal(g.state, "devolviendo"); assert.equal(h.state, "pagado"); G.applyPay(db, c(), pay(g.id, "6", { status: "refunded" })); assert.equal(g.state, "reembolsado");
});
test("un pago que llega cuando el regalo ya se recibió, o el streamer lo sacó, se devuelve", () => {
  const db = base(), tarde = go(db), g = go(db, T + G.RESERVE + 1); G.applyPay(db, c(), pay(g.id, "1")); G.step(db, c(), g.id, "comprado", "", "eq"); G.step(db, c(), g.id, "enviado", "", "eq"); G.receive(db, c(), g.id, "pepe", ""); assert.deepEqual(G.applyPay(db, c(), pay(tarde.id, "2")), { refund: "2" }); assert.equal(tarde.state, "devolviendo");
  const d2 = base(), h = go(d2); answer(d2, "pepe", "a1", "no"); assert.deepEqual(G.applyPay(d2, c(), pay(h.id, "3")), { refund: "3" });
});
test("pasos en orden, devolución y contracargo", () => {
  const db = base(), g = go(db); assert.throws(() => G.step(db, c(), g.id, "comprado", "", "eq")); G.applyPay(db, c(), pay(g.id)); assert.throws(() => G.step(db, c(), g.id, "enviado", "", "eq")); G.step(db, c(), g.id, "comprado", "", "eq");
  assert.equal(G.regret(db, c(), g.token).state, "comprado"); assert.ok(g.asked); assert.throws(() => G.receive(db, c(), g.id, "otro", "")); G.step(db, c(), g.id, "enviado", "SEG1", "eq"); G.receive(db, c(), g.id, "pepe", "Gracias"); assert.equal(db.asks[0].status, "no"); G.applyPay(db, c(), pay(g.id, "1", { status: "charged_back" })); assert.equal(g.state, "reembolsado");
});
test("el fan no ve costo, sucursal, seguimiento ni número de pago, y el streamer no ve el precio", () => { const db = base(), g = go(db); G.applyPay(db, c(), pay(g.id, "987654")); G.step(db, c(), g.id, "comprado", "", "eq"); G.step(db, c(), g.id, "enviado", "SEG1", "eq"); const f = JSON.stringify(G.fanGift(db, g.token)); for (const x of ["8000", "Sucursal", "SEG1", "987654", "Pepe Prueba"]) assert.ok(!f.includes(x), x); assert.ok(!JSON.stringify(G.creatorGifts(db, "pepe")).includes("10000")); });
