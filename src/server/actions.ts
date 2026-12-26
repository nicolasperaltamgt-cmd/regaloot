"use server";
import { randomBytes, randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import type { z } from "zod";
import { AppError, type DB, type Role, type User } from "@/domain/types";
import { s } from "@/domain/schemas";
import * as A from "@/domain/asks";
import * as E from "@/domain/engine";
import * as G from "@/domain/gifts";
import { split } from "@/domain/finance";
import { moderate } from "@/domain/moderation";
import { check, closeSession, demoMode, hash, home, ip, limited, me, openSession, mark } from "./auth";
import { giveBack, syncOpen } from "./gifts";
import { createCheckout, payMode, siteUrl } from "./pay";
import * as P from "@/domain/partners";
import { store } from "./store";

export type Result<T = unknown> = { ok: true; data: T } | { ok: false; error: string };

/** Toda mutación pasa por acá: límite de solicitudes, sesión, rol, validación y transacción. */
async function run<S extends z.ZodType, T>(name: string, schema: S, input: unknown, roles: Role[] | null, fn: (db: DB, c: E.Ctx, data: z.infer<S>, u: User) => T, max = 40): Promise<Result<T>> {
  const u = await me();
  if (await limited(`${name}:${u?.id ?? (await ip())}`, max)) return { ok: false, error: "Demasiados intentos. Esperá un minuto y probá de nuevo." };
  if (roles && (!u || !roles.includes(u.role))) return { ok: false, error: "No tenés permiso para hacer esto." };
  const p = schema.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  try {
    const data = await store.mutate((db, c) => fn(db, c, p.data, u!));
    revalidatePath("/", "layout");
    return { ok: true, data };
  } catch (e) {
    if (e instanceof AppError) return { ok: false, error: e.message };
    console.error(name, e);
    return { ok: false, error: "Algo falló de nuestro lado. Probá de nuevo." };
  }
}
const own = <T extends { handle: string }>(x: T | undefined, u: User): T => { if (!x || x.handle !== u.ref) throw new AppError("No encontramos ese elemento."); return x; };
const ownMedia = (db: DB, src: string, u: string) => { if (src.startsWith("/api/media/") && !db.media.some((m) => src.endsWith(m.id) && m.owner === u && !m.private)) throw new AppError("Esa imagen no es tuya."); };

/* ——— Sesión ——— */
export async function login(input: unknown): Promise<Result<string>> {
  if (await limited(`login:${await ip()}`, 10) || await limited(`login-de:${String((input as { email?: unknown })?.email ?? "").toLowerCase().slice(0, 120)}`, 20, 15 * 60_000)) return { ok: false, error: "Demasiados intentos. Esperá un minuto." };
  const p = s.login.safeParse(input);
  // Versión real: la cuenta de administración se crea la primera vez que entra con los datos de la configuración.
  const boss = process.env.ADMIN_EMAIL?.toLowerCase(), key = process.env.ADMIN_PASSWORD;
  if (!demoMode && p.success && boss && key && key.length >= 12 && p.data.email.toLowerCase() === boss && !(await store.read()).users.some((x) => x.role === "admin") && check(p.data.password, hash(key)))
    await store.mutate((db, c) => { db.users.push({ id: c.id(), email: boss, name: "Equipo Regaloot", role: "admin", ref: "admin", pass: hash(key) }); });
  const u = p.success ? (await store.read()).users.find((x) => x.email === p.data.email.toLowerCase()) : null;
  if (!p.success || !u || u.blocked || !check(p.data.password, u.pass)) return { ok: false, error: "El email o la contraseña no coinciden." };
  await openSession(u.id);
  return { ok: true, data: home[u.role] };
}
/** Entra a una cuenta ficticia. Solo cuentas sembradas sin contraseña y solo en modo demo. */
export async function enterDemo(id: string): Promise<Result<string>> {
  const u = (await store.read()).users.find((x) => x.id === id);
  if (!demoMode || !u || u.pass || u.blocked) return { ok: false, error: "Esa cuenta de demostración no está disponible." };
  await openSession(u.id);
  return { ok: true, data: home[u.role] };
}
export async function logout() { await closeSession(); }

export async function signup(input: unknown): Promise<Result<string>> {
  const guest = `alta-${await ip()}`;
  const r = await run("signup", s.signup, input, null, (db, c, d) => {
    if (db.creators.some((x) => x.handle === d.handle)) throw new AppError("Ese nombre de usuario ya está en uso.");
    if (db.users.some((x) => x.email === d.email.toLowerCase())) throw new AppError("Ya hay una cuenta con ese email.");
    if (!demoMode) {
      if (!d.adult) throw new AppError("Para crear una cuenta tenés que ser mayor de 18 años.");
      if (d.email.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase()) throw new AppError("Ya hay una cuenta con ese email.");
      if (!Object.values(d.socials).some(Boolean)) throw new AppError("Sumá al menos un canal para que podamos verificarlo.");
      if (moderate(`${d.name} ${d.handle.replace(/_/g, " ")} ${d.bio}`)) throw new AppError("Revisá tu nombre y tu biografía: no pongas datos de contacto ni enlaces.");
    } else if (!db.points.some((x) => x.id === d.pointId && x.active)) throw new AppError("Elegí un punto de retiro.");
    const id = c.id();
    for (const src of [d.avatar, d.cover]) { ownMedia(db, src, guest); const m = db.media.find((x) => src.endsWith(x.id)); if (m) m.owner = id; }
    db.users.push({ id, email: d.email.toLowerCase(), name: d.name, role: "creador", ref: d.handle, pass: hash(d.password) });
    db.creators.push({
      handle: d.handle, name: d.name, bio: d.bio, avatar: d.avatar, cover: d.cover, accent: "#53FC18", niche: d.niche, socials: d.socials, pointId: d.pointId || null, ...(demoMode ? {} : { proof: `RG-${randomInt(100000, 1000000)}` }),
      privacy: { showThanks: true, showGifters: true, acceptMessages: true }, alert: { key: randomBytes(18).toString("base64url"), color: "#53FC18", style: "tarjeta", seconds: 7, showMessage: true },
      visits: Array(8).fill(0), demo: false,
    });
    d.products.filter((x) => db.products.some((p) => p.id === x)).forEach((productId, i) => db.wishes.push({ id: c.id(), handle: d.handle, productId, max: 1, got: 0, featured: i < 3, note: "" }));
    db.notices.unshift({ id: c.id(), handle: d.handle, text: "Tu Regaloot está publicado. Compartí tu enlace.", href: "/panel/perfil", at: c.now, read: false });
    const n = demoMode ? 0 : A.waiting(db, E.getCreator(db, d.handle)).length;
    if (n) db.notices.unshift({ id: c.id(), handle: d.handle, text: n === 1 ? "Ya hay un pedido esperándote." : `Ya hay ${n} pedidos esperándote.`, href: "/panel/wishlist", at: c.now, read: false });
    E.log(db, c, d.handle, "Alta de creador", d.handle);
    return id;
  }, 8);
  if (!r.ok) return r;
  await openSession(r.data);
  return { ok: true, data: "/panel" };
}
export async function handleFree(h: string) { return !await limited(`free:${await ip()}`, 60) && !(await store.read()).creators.some((c) => c.handle === h); }

/* ——— Comprador ——— */
export async function buy(input: unknown): Promise<Result<string>> {
  return run("buy", s.checkout, input, null, (db, c, d) => {
    if (!demoMode) throw new AppError("Las compras todavía no están abiertas. No se cobró nada.");
    if (d.method === "rechazar") throw new AppError("El pago simulado fue rechazado. No se creó ningún pedido.");
    return E.placeOrder(db, c, d, randomBytes(24).toString("base64url")).token;
  }, 12);
}
export async function cancelOrder(input: unknown) {
  return run("cancel", s.cancel, input, null, (db, c, d) => {
    const o = db.orders.find((x) => x.token === d.token);
    if (!o) throw new AppError("No encontramos ese pedido.");
    E.openClaim(db, c, o, "fan", "cancelacion", "Cancelado desde el seguimiento.", "reembolso", []);
  });
}
export async function report(input: unknown) {
  return run("report", s.report, input, null, (db, c, d) => { E.getCreator(db, d.handle); db.reports.unshift({ id: c.id(), handle: d.handle, reason: d.reason, at: c.now, status: "abierto" }); }, 5);
}
export async function sendLead(input: unknown) {
  return run("lead", s.lead, input, null, (db, c, d) => { db.leads.unshift({ ...d, id: c.id(), at: c.now, status: "nueva" }); E.log(db, c, "web", "Solicitud comercial", d.company); }, 5);
}

/* ——— Pedidos de la comunidad ——— */
/** El fan no deja datos: una cookie al azar evita que el mismo navegador pida dos veces lo mismo. */
export async function ask(input: unknown) {
  if (demoMode) return { ok: false as const, error: "Los pedidos están en la versión real." };
  const jar = await cookies(), old = jar.get("regaloot_fan")?.value, fan = old && /^[\w-]{24}$/.test(old) ? old : randomBytes(18).toString("base64url");
  if (await limited(`ask:${await ip()}`, 12)) return { ok: false as const, error: "Muchos pedidos seguidos. Esperá un minuto." };
  const r = await run("ask", s.ask, input, null, (db, c, d) => A.addAsk(db, c, d, fan), 12);
  if (r.ok && fan !== old) jar.set("regaloot_fan", fan, { httpOnly: true, sameSite: "lax", secure: process.env.COOKIE_SECURE === "true", path: "/", maxAge: 31536000 });
  return r;
}
export async function addToList(input: unknown) { return run("askOwn", s.askOwn, input, ["creador"], (db, c, d, u) => A.addOwn(db, c, u.ref, d.item)); }
export async function answerAsk(input: unknown) { return run("askAnswer", s.askAnswer, input, ["creador"], (db, _c, d, u) => A.answer(db, u.ref, d.id, d.to), 120); }
export async function deleteAccount(input: unknown): Promise<Result> {
  if (demoMode) return { ok: false, error: "Las cuentas de la demo no se borran." };
  const r = await run("deleteAccount", s.password, input, ["creador"], (db, c, d, u) => {
    if (!check(d.password, u.pass)) throw new AppError("La contraseña no coincide.");
    if (db.gifts.some((g) => g.handle === u.ref && (G.active(g) || (g.state === "pendiente" && c.now - g.at < G.RESERVE)))) throw new AppError("Tenés regalos en camino o pagándose. Vas a poder borrar la cuenta cuando se terminen.");
    for (const g of db.gifts) if (g.handle === u.ref) { g.handle = "cuenta borrada"; g.thanks = ""; }
    const h = u.ref, keep = <T extends { handle: string }>(l: T[]) => l.filter((x) => x.handle !== h);
    db.users = db.users.filter((x) => x.id !== u.id); db.media = db.media.filter((m) => m.owner !== u.id);
    db.creators = keep(db.creators); db.asks = keep(db.asks); db.wishes = keep(db.wishes); db.notices = keep(db.notices); db.alerts = keep(db.alerts); db.reports = keep(db.reports);
    for (const a of db.audit) { if (a.actor === h) a.actor = "cuenta borrada"; if (a.target === h) a.target = "cuenta borrada"; }
  }, 5);
  if (r.ok) await closeSession();
  return r;
}

/* ——— Contraseña olvidada ——— */
export async function askReset(input: unknown) { return run("askReset", s.resetAsk, input, null, (db, c, d) => { const u = db.users.find((x) => ["creador", "comercio"].includes(x.role) && !x.blocked && x.email === d.email.toLowerCase()); if (u) u.resetAsk = c.now; }, 4); }
/** El equipo genera el enlace y lo manda al email de la cuenta. */
export async function makeReset(input: unknown) {
  return run("makeReset", s.id, input, ["admin"], (db, c, d, a) => {
    const u = db.users.find((x) => x.id === d.id && ["creador", "comercio"].includes(x.role)); if (!u) throw new AppError("No encontramos esa cuenta.");
    const t = randomBytes(32).toString("base64url"); u.reset = { hash: mark(t), until: c.now + 864e5 }; delete u.resetAsk;
    E.log(db, c, a.name, "Generó un enlace de contraseña", u.ref); return `${siteUrl()}/clave/${t}`;
  }, 20);
}
export async function newPassword(input: unknown) {
  return run("newPassword", s.resetDo, input, null, (db, c, d) => {
    const h = mark(d.token), u = db.users.find((x) => x.reset?.hash === h && x.reset.until > c.now && !x.blocked);
    if (!u) throw new AppError("El enlace venció o ya se usó. Pedí otro.");
    u.pass = hash(d.password); u.since = c.now; delete u.reset; delete u.resetAsk; E.log(db, c, u.ref, "Cambió su contraseña", u.ref);
  }, 8);
}

/* ——— Regalos pagados ——— */
/** Reserva el producto y devuelve la dirección de Mercado Pago. La tarjeta nunca pasa por Regaloot. */
export async function payGift(input: unknown): Promise<Result<string>> {
  const mode = await payMode();
  if (mode === "off") return { ok: false, error: "Los pagos todavía no están abiertos. No se cobró nada." };
  const r = await run("payGift", s.gift, input, null, (db, c, d) => G.start(db, c, d, randomBytes(24).toString("base64url"), mode), 6);
  if (!r.ok) return r;
  try { return { ok: true, data: await createCheckout(r.data) }; } catch (e) {
    console.error("crear cobro", (e as Error).message);
    await store.mutate((db) => { db.gifts = db.gifts.filter((g) => g.id !== r.data.id || g.payId); });
    return { ok: false, error: "Mercado Pago no respondió. No se cobró nada. Probá de nuevo en un rato." };
  }
}
/** Pide el reintegro. Si Mercado Pago falla, queda «Devolviendo el dinero» y se reintenta desde el panel. */
async function moneyBack(payId?: string, merchantId?: string): Promise<Result<string>> {
  try { if (payId) await giveBack(payId, merchantId); revalidatePath("/", "layout"); return { ok: true, data: "" }; } catch (e) { console.error("devolver", (e as Error).message); return { ok: false, error: "Mercado Pago no respondió. La devolución quedó anotada y la vamos a reintentar." }; }
}
export async function cancelGift(input: unknown): Promise<Result<string>> {
  const r = await run("cancelGift", s.cancel, input, null, (db, c, d) => { const g = G.regret(db, c, d.token); return { state: g.state, payId: g.payId, m: g.merchantId }; }, 10);
  if (!r.ok) return r;
  return r.data.state === "devolviendo" ? moneyBack(r.data.payId, r.data.m) : { ok: true, data: "" };
}
export async function setGiftPrice(input: unknown) { return run("giftPrice", s.giftPrice, input, ["admin"], (db, c, d, u) => G.setPrice(db, c, d, u.name), 90); }
export async function stepGift(input: unknown) { return run("giftStep", s.giftStep, input, ["admin"], (db, c, d, u) => G.step(db, c, d.id, d.to, d.track, u.name), 90); }
export async function refundGift(input: unknown): Promise<Result<string>> {
  const r = await run("refundGift", s.id, input, ["admin"], (db, c, d, u) => { const g = G.mustRefund(db, c, d.id, u.name); return { payId: g.payId, m: g.merchantId }; }, 30);
  return r.ok ? moneyBack(r.data.payId, r.data.m) : r;
}
export async function checkPays(): Promise<Result<number>> {
  const u = await me();
  if (u?.role !== "admin" || !(process.env.MP_ACCESS_TOKEN || process.env.MP_CLIENT_ID) || await limited("checkPays", 6)) return { ok: false, error: "No se puede revisar ahora." };
  try { const n = await syncOpen(); revalidatePath("/", "layout"); return { ok: true, data: n }; } catch (e) { console.error("revisar", (e as Error).message); return { ok: false, error: "Mercado Pago no respondió. Probá en un rato." }; }
}
export async function savePickup(input: unknown) { return run("setPickup", s.pickup, input, ["creador"], (db, c, d, u) => { E.getCreator(db, u.ref).pickup = { who: d.who, branch: d.branch }; E.log(db, c, u.ref, "Cambió su sucursal de retiro", "Dato reservado"); }, 10); }
export async function gotGift(input: unknown) { return run("got", s.got, input, ["creador"], (db, c, d, u) => G.receive(db, c, d.id, u.ref, d.thanks)); }

/* ——— Creador ——— */
export async function saveProfile(input: unknown) {
  return run("profile", s.profile, input, ["creador"], (db, c, d, u) => { ownMedia(db, d.avatar, u.id); ownMedia(db, d.cover, u.id); const cr = E.getCreator(db, u.ref);
    if (!demoMode) { if (moderate(`${d.name} ${d.bio}`)) throw new AppError("Revisá tu nombre y tu biografía: no pongas datos de contacto ni enlaces."); if (JSON.stringify(Object.entries(d.socials).filter((x) => x[1]).sort()) !== JSON.stringify(Object.entries(cr.socials).filter((x) => x[1]).sort())) { if (!Object.values(d.socials).some(Boolean)) throw new AppError("Dejá al menos un canal."); cr.proof ??= `RG-${randomInt(100000, 1000000)}`; } }
    Object.assign(cr, d); db.media = db.media.filter((m) => m.owner !== u.id || m.private || d.avatar.endsWith(m.id) || d.cover.endsWith(m.id)); E.log(db, c, u.ref, "Perfil actualizado", u.ref); });
}
export async function toggleWish(input: unknown) {
  return run("wish", s.wish, input, ["creador"], (db, c, d, u) => {
    const i = db.wishes.findIndex((w) => w.handle === u.ref && w.productId === d.productId);
    if (i >= 0) { db.wishes.splice(i, 1); return false; }
    E.getProduct(db, d.productId);
    db.wishes.push({ id: c.id(), handle: u.ref, productId: d.productId, max: 1, got: 0, featured: false, note: "" });
    return true;
  }, 120);
}
export async function editWish(input: unknown) {
  return run("wishEdit", s.wishEdit, input, ["creador"], (db, _c, d, u) => { const w = own(db.wishes.find((x) => x.id === d.id), u); if (d.max < w.got) throw new AppError(`Ya recibiste ${w.got}. El máximo no puede ser menor.`); Object.assign(w, { max: d.max, featured: d.featured, note: d.note }); }, 120);
}
export async function moveWish(input: unknown) {
  return run("wishMove", s.move, input, ["creador"], (db, _c, d, u) => {
    const w = own(db.wishes.find((x) => x.id === d.id), u), mine = db.wishes.filter((x) => x.handle === u.ref), other = mine[mine.indexOf(w) + d.dir];
    if (!other) return;
    const a = db.wishes.indexOf(w), b = db.wishes.indexOf(other); [db.wishes[a], db.wishes[b]] = [other, w];
  }, 200);
}
export async function setPoint(input: unknown) {
  return run("point", s.id, input, ["creador"], (db, c, d, u) => {
    if (!db.points.some((p) => p.id === d.id && p.active)) throw new AppError("Ese punto no está disponible.");
    E.getCreator(db, u.ref).pointId = d.id; E.log(db, c, u.ref, "Cambió su punto de retiro", "Dato reservado");
  });
}
/** El código viaja solo cuando el creador lo pide, y queda auditado. */
export async function revealCode(input: unknown) {
  return run("code", s.id, input, ["creador"], (db, c, d, u) => { const o = own(db.orders.find((x) => x.id === d.id), u); if (!o.pickup) throw new AppError("Este regalo todavía no tiene código."); E.log(db, c, u.ref, "Consultó un código de retiro", o.code); return o.pickup; }, 20);
}
export async function pickUp(input: unknown) {
  return run("pickup", s.id, input, ["creador"], (db, c, d, u) => E.advance(db, c, own(db.orders.find((x) => x.id === d.id), u), u.ref, ["retirado"]));
}
export async function thank(input: unknown) {
  return run("thank", s.thanks, input, ["creador"], (db, _c, d, u) => { const o = own(db.orders.find((x) => x.id === d.id), u); if (o.status !== "retirado") throw new AppError("Vas a poder agradecer cuando retires el regalo."); o.thanks = d.text; });
}
export async function showMessage(input: unknown) {
  return run("showMsg", s.id, input, ["creador"], (db, _c, d, u) => { const o = own(db.orders.find((x) => x.id === d.id), u); o.hidden = !o.hidden; });
}
export async function claim(input: unknown) {
  return run("claim", s.claim, input, ["creador"], (db, c, d, u) => {
    const o = own(db.orders.find((x) => x.id === d.id), u);
    for (const f of d.photos) if (!db.media.some((m) => f.endsWith(m.id) && m.owner === u.id && m.private)) throw new AppError("Volvé a adjuntar las fotos.");
    return E.openClaim(db, c, o, "creador", d.reason, d.detail, d.want, d.photos).id;
  });
}
export async function saveAlert(input: unknown) {
  return run("alert", s.alert, input, ["creador"], (db, _c, d, u) => { const c = E.getCreator(db, u.ref); c.alert = { ...c.alert, ...d }; });
}
export async function rotateAlertKey() {
  return run("alertKey", s.id, { id: "x" }, ["creador"], (db, c, _d, u) => { E.getCreator(db, u.ref).alert.key = randomBytes(18).toString("base64url"); E.log(db, c, u.ref, "Renovó el enlace de alertas", u.ref); });
}
export async function testAlert(productId?: string) {
  return run("testAlert", s.id, { id: "x" }, ["creador"], (db, c, _d, u) => {
    const w = db.wishes.find((x) => x.handle === u.ref && x.productId === productId) ?? db.wishes.find((x) => x.handle === u.ref), p = w ? E.getProduct(db, w.productId) : db.products[0];
    db.alerts.push({ id: c.id(), handle: u.ref, fan: "Fan de prueba", product: p.name, photo: p.photo, message: "¡Aguante el directo!", at: c.now });
  });
}
export async function readNotices() {
  return run("notices", s.id, { id: "x" }, ["creador"], (db, _c, _d, u) => { db.notices.forEach((n) => { if (n.handle === u.ref) n.read = true; }); });
}

/* ——— Comercio y administración ——— */
export async function saveProduct(input: unknown) {
  return run("product", s.product, input, ["comercio"], (db, c, d, u) => {
    ownMedia(db, d.photo, u.id);
    if (d.id) { const p = db.products.find((x) => x.id === d.id && x.merchantId === u.ref); if (!p) throw new AppError("Ese producto no es de tu comercio."); Object.assign(p, d); }
    else db.products.unshift({ ...d, id: c.id(), merchantId: u.ref });
    E.log(db, c, u.name, d.id ? "Editó un producto" : "Agregó un producto", d.name);
  });
}
export async function advanceOrder(input: unknown) {
  return run("advance", s.id, input, ["comercio", "admin"], (db, c, d, u) => {
    const o = E.getOrder(db, d.id);
    if (u.role === "comercio" && o.merchantId !== u.ref) throw new AppError("Ese pedido no es de tu comercio.");
    E.advance(db, c, o, u.name, u.role === "comercio" ? ["preparando", "en_camino"] : ["preparando", "en_camino", "disponible"]);
  }, 90);
}
export async function stepClaim(input: unknown) {
  return run("claimStep", s.claimStep, input, ["comercio", "admin"], (db, c, d, u) => {
    const k = db.claims.find((x) => x.id === d.id);
    if (u.role === "comercio" && (!k || E.getOrder(db, k.orderId).merchantId !== u.ref)) throw new AppError("Ese reclamo no es de tu comercio.");
    E.stepClaim(db, c, d.id, d.to, u.name);
  });
}
export async function notPickedUp(input: unknown) {
  return run("noRetirado", s.id, input, ["admin"], (db, c, d) => { const k = E.openClaim(db, c, E.getOrder(db, d.id), "admin", "no_retirado", "Venció el plazo de guarda en el punto.", "reembolso", []); return k.id; });
}
export async function saveFinance(input: unknown) {
  return run("finance", s.finance, input, ["admin"], (db, c, d, u) => {
    const min = Math.min(...db.products.filter((p) => p.active).map((p) => split(d, p.price, db.merchants.find((m) => m.id === p.merchantId)!.commission).margin));
    Object.assign(db.finance, d); E.log(db, c, u.name, "Cambió los supuestos económicos", d.allowNegative ? "Margen negativo autorizado" : "Margen negativo bloqueado");
    return min;
  });
}
/** Acceso excepcional a logística: pide motivo y deja rastro. */
export async function revealPoint(input: unknown) {
  return run("reveal", s.reveal, input, ["admin"], (db, c, d, u) => { const k = E.getCreator(db, d.handle); E.log(db, c, u.name, `Consultó el punto de retiro: ${d.reason}`, d.handle); return k.pickup && !demoMode ? `${k.pickup.branch}. Retira: ${k.pickup.who}` : db.points.find((p) => p.id === k.pointId)?.name ?? "Sin punto"; }, 10);
}
export async function adminToggle(input: unknown) {
  return run("adminToggle", s.adminFlag, input, ["admin"], (db, c, d, u) => {
    if (d.kind === "creador") { const x = E.getCreator(db, d.id); x.suspended = !x.suspended; }
    if (d.kind === "producto") { const x = E.getProduct(db, d.id); x.active = !x.active; }
    if (d.kind === "punto") { const x = db.points.find((p) => p.id === d.id); if (x) x.active = !x.active; }
    if (d.kind === "usuario") { const x = db.users.find((p) => p.id === d.id); if (x && x.id !== u.id) x.blocked = !x.blocked; }
    if (d.kind === "mensaje") { const x = E.getOrder(db, d.id); x.hidden = !x.hidden; }
    if (d.kind === "reporte") { const x = db.reports.find((p) => p.id === d.id); if (x) x.status = x.status === "abierto" ? "resuelto" : "abierto"; }
    if (d.kind === "solicitud") { const x = db.leads.find((p) => p.id === d.id); if (x) x.status = x.status === "nueva" ? "contactada" : x.status === "contactada" ? "cerrada" : "nueva"; }
    if (d.kind === "canal") { const x = E.getCreator(db, d.id); if (x.proof) A.verify(db, c, x, u.name); }
    if (d.kind === "pedido") { const x = db.asks.find((p) => p.id === d.id); if (x) x.hidden = !x.hidden; }
    E.log(db, c, u.name, `Moderación: ${d.kind}`, d.id);
  }, 90);
}
export async function resetDemo(): Promise<Result<null>> {
  const u = await me();
  if (!demoMode || u?.role !== "admin") return { ok: false, error: "No tenés permiso para hacer esto." };
  await store.reset(); revalidatePath("/", "layout");
  return { ok: true, data: null };
}

/* ——— Comercios asociados y lanzamiento (versión real) ——— */
export async function applyPartner(input: unknown): Promise<Result<string>> {
  if (demoMode) return { ok: false, error: "El alta de comercios está en la versión real." };
  const r = await run("partner", s.partner, input, null, (db, c, d) => {
    const email = d.email.toLowerCase();
    if (email === process.env.ADMIN_EMAIL?.toLowerCase() || db.users.some((x) => x.email === email)) throw new AppError("Ya hay una cuenta con ese email.");
    const { email: _, password, terms: __, ...data } = d, m = P.apply(db, c, data), id = c.id();
    db.users.push({ id, email, name: m.name, role: "comercio", ref: m.id, pass: hash(password) });
    return id;
  }, 3);
  if (!r.ok) return r;
  await openSession(r.data);
  return { ok: true, data: "/comercio" };
}
export async function reviewPartner(input: unknown) { return run("reviewPartner", s.reviewPartner, input, ["admin"], (db, c, d, u) => P.review(db, c, d.id, d.status, d.commission, u.name), 60); }
export async function launchCheck(input: unknown) {
  return run("launchCheck", s.launchCheck, input, ["admin"], (db, c, d, u) => {
    db.checks = db.checks.filter((x) => x.id !== d.id);
    if (d.done) db.checks.push({ id: d.id, by: u.name, at: c.now, note: d.note });
    else db.checks = db.checks.filter((x) => x.id !== "aprobacion"); // Sin un requisito, la aprobación deja de valer.
    E.log(db, c, u.name, `${d.done ? "Confirmó" : "Retiró"} requisito de lanzamiento: ${d.id}`, d.note);
  }, 30);
}
/** Un comercio solo mueve sus propios pedidos. */
export async function shipGift(input: unknown) {
  return run("shipGift", s.shipGift, input, ["comercio"], (db, c, d, u) => {
    if (!db.gifts.some((g) => g.id === d.id && g.merchantId === u.ref)) throw new AppError("Ese pedido no es de tu comercio.");
    G.step(db, c, d.id, d.to, d.track, u.name);
  }, 90);
}
/** Datos para la etiqueta: solo del pedido propio, pagado y sin despachar, y queda registrado. */
export async function deliveryData(input: unknown) {
  return run("delivery", s.id, input, ["comercio"], (db, c, d, u) => {
    const g = db.gifts.find((x) => x.id === d.id && x.merchantId === u.ref && ["pagado", "comprado"].includes(x.state));
    const k = g && db.creators.find((x) => x.handle === g.handle);
    if (!g || !k?.pickup) throw new AppError("Ese pedido no tiene datos de entrega disponibles.");
    E.log(db, c, u.name, `Consultó datos de entrega del pedido ${g.code}`, g.handle);
    return `${k.pickup.branch}. Retira: ${k.pickup.who}`;
  }, 20);
}
/** El streamer suma a su lista un producto del catálogo. */
export async function addProduct(input: unknown) {
  return run("addProduct", s.id, input, ["creador"], (db, c, d, u) => {
    const p = db.products.find((x) => x.id === d.id);
    if (!p || !P.sellable(db, p)) throw new AppError("Ese producto no está disponible.");
    const mine = db.asks.find((a) => a.handle === u.ref && (a.productId === p.id || A.norm(a.item) === A.norm(p.name)));
    if (mine) { if (G.given(db, mine.id)) throw new AppError("Ya te lo regalaron."); mine.status = "quiere"; mine.productId = p.id; return; }
    if (db.asks.filter((a) => a.handle === u.ref && a.status === "quiere").length >= 60) throw new AppError("Tu lista llegó al máximo de 60 productos.");
    db.asks.unshift({ id: c.id(), handle: u.ref, item: p.name, fans: [], own: true, status: "quiere", hidden: false, at: c.now, productId: p.id });
  }, 60);
}
export async function revokeGift(input: unknown): Promise<Result<string>> {
  const r = await run("revoke", s.revoke, input, null, (db, c, d) => { const code = G.revoke(db, c, d.code, d.operation), g = db.gifts.find((x) => x.code === d.code && x.payId === d.operation)!; return { code, state: g.state, payId: g.payId, m: g.merchantId }; }, 5);
  if (!r.ok) return r;
  if (r.data.state === "devolviendo") await moneyBack(r.data.payId, r.data.m);
  return { ok: true, data: r.data.code };
}

/* ——— Sponsor ——— */
export async function createCampaign(input: unknown) {
  return run("campaign", s.campaign, input, ["sponsor"], (db, c, d, u) => {
    d.products.forEach((p) => E.getProduct(db, p)); d.handles.forEach((h) => E.getCreator(db, h));
    db.campaigns.unshift({ ...d, id: c.id(), sponsorId: u.ref, status: "activa", spent: 0, impressions: Array(8).fill(0), clicks: Array(8).fill(0) });
    E.log(db, c, u.name, "Creó una campaña", d.name);
  });
}
export async function toggleCampaign(input: unknown) {
  return run("campaignToggle", s.id, input, ["sponsor"], (db, _c, d, u) => { const k = db.campaigns.find((x) => x.id === d.id && x.sponsorId === u.ref); if (!k || k.status === "finalizada") throw new AppError("Esa campaña no se puede modificar."); k.status = k.status === "activa" ? "pausada" : "activa"; });
}

/* ——— Presentación: un pedido recorre toda la app ——— */
export async function present(step: "preparar" | "comprar" | "despachar" | "disponible" | "retirar" | "reclamar", token: string): Promise<Result<string>> {
  if (!demoMode) return { ok: false, error: "La presentación solo funciona en modo demo." };
  if (await limited(`present:${await ip()}`, 60)) return { ok: false, error: "Esperá un minuto y seguí." };
  try {
    const out = await store.mutate((db, c) => {
      if (step === "preparar") { // Deja lugar en la lista y la campaña de ejemplo activa, aunque la demo ya se haya usado muchas veces.
        const w = db.wishes.find((x) => x.handle === "lunavera" && x.productId === "auris"), p = E.getProduct(db, "auris"), k = db.campaigns.find((x) => x.id === "k1");
        if (w) w.max = Math.max(w.max, w.got + 3); p.active = true; p.stock = Math.max(p.stock, 10);
        if (k) { k.status = "activa"; k.budget = Math.max(k.budget, k.spent + 500_000); }
        return "";
      }
      const order = ["comprar", "despachar", "disponible", "retirar", "reclamar"].indexOf(step);
      let o = db.orders.find((x) => x.token === token && x.token.startsWith("presentacion-"));
      if (!o || o.status === "reembolsado" || (order === 0 && o.status !== "pagado")) {
        const w = db.wishes.find((x) => x.handle === "lunavera" && x.productId === "auris");
        if (w && w.got >= w.max) w.max = w.got + 1;
        E.getProduct(db, "auris").stock ||= 5;
        o = E.placeOrder(db, c, { handle: "lunavera", productId: "auris", variant: E.getProduct(db, "auris").variants[0] ?? "", message: "¡Para los directos de invierno!", name: "Tomi", email: "tomi@example.com", showName: true }, `presentacion-${randomBytes(16).toString("base64url")}`);
        o.demo = true;
      }
      const target = [1, 3, 4, 5, 5][order], flow = ["iniciado", "pagado", "preparando", "en_camino", "disponible", "retirado"];
      while (flow.indexOf(o.status) >= 0 && flow.indexOf(o.status) < target) E.advance(db, c, o, "presentación", ["preparando", "en_camino", "disponible", "retirado"]);
      if (order === 4 && o.status === "retirado") E.openClaim(db, c, o, "creador", "danado", "Un auricular llegó sin sonido.", "cambio", []);
      return o.token;
    });
    revalidatePath("/", "layout");
    return { ok: true, data: out };
  } catch (e) { return { ok: false, error: e instanceof AppError ? e.message : "No pudimos avanzar la demostración." }; }
}
