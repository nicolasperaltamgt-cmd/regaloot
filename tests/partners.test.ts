import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import * as G from "../src/domain/gifts";
import { MANUAL, payModeFor } from "../src/domain/launch";
import * as P from "../src/domain/partners";
import type { DB } from "../src/domain/types";
import { blank } from "../src/server/seed";

const T = 1_800_000_000_000; let k = 0;
const c = (now = T) => ({ now, id: () => `p${++k}`, code: () => String(100000 + k) });
const form = { name: "Tienda", legalName: "Tienda SRL", cuit: "30-12345678-1", taxStatus: "monotributo" as const, phone: "11 4444 5555", about: "Periféricos", shipping: "Correo", returns: "10 días" };
function base(stock = 1) {
  const db: DB = blank(T), m = P.apply(db, c(), form);
  db.creators.push({ handle: "pepe", name: "Pepe", socials: {}, pickup: { who: "Persona Reservada", branch: "Sucursal de prueba" } } as never);
  db.products.push({ id: "x", name: "Micrófono", cat: "Streaming", price: 50000, shipCost: 5000, stock, active: true, merchantId: m.id, desc: "", photo: "", variants: [] });
  db.asks.push({ id: "a1", handle: "pepe", item: "Micrófono", productId: "x", fans: [], own: true, status: "quiere", hidden: false, at: T });
  return { db, m };
}
const approve = (db: DB, id: string) => { P.review(db, c(), id, "aprobado", 10, "eq"); db.merchants[0].mp = { userId: "7", access: "a", refresh: "r", expires: T, test: true }; };
const buy = (db: DB, now = T) => G.start(db, c(now), { id: "a1", handle: "pepe", price: 55000, name: "Ana", message: "" }, `t${++k}`, "test");
const pay = (ref: string, x = {}) => ({ id: "9001", ref, status: "approved", amount: 55000, currency: "ARS", test: false, ...x });

test("CUIT: valida el dígito verificador", () => { assert.ok(P.validCuit("30-12345678-1")); assert.ok(!P.validCuit("30-12345678-2")); assert.ok(!P.validCuit("123")); });
test("no se vende sin aprobación y cuenta vinculada", () => {
  const { db, m } = base(); assert.throws(() => buy(db)); P.review(db, c(), m.id, "aprobado", 10, "eq"); assert.throws(() => buy(db)); approve(db, m.id); assert.equal(buy(db).fee, 5000);
  assert.equal(P.catalog(db).length, 1); P.review(db, c(), m.id, "suspendido", 10, "eq"); assert.equal(P.catalog(db).length, 0);
  assert.throws(() => P.apply(db, c(), form), /CUIT/);
});
test("con plata real no se venden pedidos sin comercio ni de cuentas de prueba", () => {
  const t = base(); approve(t.db, t.m.id); assert.equal(G.missing(t.db, t.db.asks[0], T, "test"), ""); assert.ok(G.missing(t.db, t.db.asks[0], T, "live")); t.db.merchants[0].mp!.test = false; assert.equal(G.missing(t.db, t.db.asks[0], T, "live"), "");
  const { db } = base(); delete db.asks[0].productId; db.asks[0].price = 55000; db.asks[0].pricedAt = T;
  assert.equal(G.missing(db, db.asks[0], T, "live"), "Todavía no hay un comercio que lo venda");
});
test("el stock baja al cobrar una sola vez y vuelve al reembolsar", () => {
  const { db, m } = base(); approve(db, m.id); const g = buy(db);
  G.applyPay(db, c(), pay(g.id)); G.applyPay(db, c(), pay(g.id)); assert.equal(db.products[0].stock, 0);
  G.applyPay(db, c(), pay(g.id, { status: "refunded" })); assert.equal(db.products[0].stock, 1);
});
test("un pago tarde devuelto no suma stock", () => {
  const { db, m } = base(2); approve(db, m.id); const late = buy(db), now = T + G.RESERVE + 1, other = buy(db, now);
  G.applyPay(db, c(now), pay(other.id, { id: "1" })); G.applyPay(db, c(now), pay(late.id, { id: "2" })); G.applyPay(db, c(now), pay(late.id, { id: "2", status: "refunded" }));
  assert.equal(db.products[0].stock, 1);
});
test("el comercio no ve a quién va, ni el fan, ni el seguimiento privado", () => {
  const { db, m } = base(); approve(db, m.id); const g = buy(db); G.applyPay(db, c(), pay(g.id));
  const v = JSON.stringify(G.merchantGifts(db, m.id)); for (const x of ["pepe", "Persona Reservada", "Sucursal", "Ana", g.token]) assert.ok(!v.includes(x), x);
  assert.equal(G.merchantGifts(db, "otro").length, 0);
});
test("arrepentimiento: pide código y operación, y repetirlo da el mismo trámite", () => {
  const { db, m } = base(); approve(db, m.id); const g = buy(db); G.applyPay(db, c(), pay(g.id));
  assert.throws(() => G.revoke(db, c(), g.code, "1")); const a = G.revoke(db, c(), g.code, "9001"); assert.equal(g.state, "devolviendo"); assert.equal(G.revoke(db, c(), g.code, "9001"), a);
});
test("lanzamiento: apagado por defecto y plata real solo con todo cumplido", () => {
  const db = blank(T), full = { DEMO_MODE: "false", LAUNCH_STAGE: "production", NEXT_PUBLIC_SITE_URL: "https://x.test", MP_CLIENT_ID: "1", MP_CLIENT_SECRET: "2", MP_WEBHOOK_SECRET: "3", MP_TOKEN_KEY: "k".repeat(32) };
  assert.equal(payModeFor({ DEMO_MODE: "false", MP_ACCESS_TOKEN: "APP_USR-x" }, db), "off");
  assert.equal(payModeFor({ DEMO_MODE: "false", LAUNCH_STAGE: "private_beta" }, db), "off");
  assert.equal(payModeFor({ DEMO_MODE: "false", LAUNCH_STAGE: "private_beta", MP_TEST_MODE: "true" }, db), "test");
  assert.equal(payModeFor(full, db), "off");
  db.checks = MANUAL.map(([id]) => ({ id, by: "eq", at: T, note: "ok" }));
  db.merchants.push({ id: "m", name: "M", about: "", commission: 10, status: "aprobado", mp: { userId: "1", access: "", refresh: "", expires: 0, test: false } });
  assert.equal(payModeFor(full, db), "off"); db.checks.push({ id: "aprobacion", by: "eq", at: T, note: "ok" }); assert.equal(payModeFor(full, db), "live");
  db.merchants[0].mp!.test = true; assert.equal(payModeFor(full, db), "off");
});
test("firma de avisos de Mercado Pago y cifrado de claves", async () => {
  process.env.MP_TOKEN_KEY = "z".repeat(40);
  const { validSignature, seal, open } = await import("../src/server/mp-crypto");
  const v1 = createHmac("sha256", "s").update("id:abc1;request-id:r1;ts:5;").digest("hex");
  assert.ok(validSignature("s", `ts=5,v1=${v1}`, "r1", "ABC1")); assert.ok(!validSignature("s", `ts=6,v1=${v1}`, "r1", "ABC1")); assert.ok(!validSignature("s", null, "r1", "1"));
  const x = seal("APP_USR-secreto"); assert.ok(!x.includes("secreto")); assert.equal(open(x), "APP_USR-secreto");
});
