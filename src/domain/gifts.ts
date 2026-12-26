import type { Ctx } from "./engine";
import { log } from "./engine";
import type { PayMode } from "./launch";
import { feeFor, sellable, total } from "./partners";
import { moderate } from "./moderation";
import { AppError, type Ask, type DB, type Gift, type GiftState } from "./types";

/** Regalos pagados de la versión real. Un producto de la lista se regala una sola vez. */
const MIN = 60_000, DAY = 864e5;
export const RESERVE = 30 * MIN, PRICE_DAYS = 7;
export const GIFT: Record<GiftState, string> = { pendiente: "Esperando el pago", pagado: "Pagado", comprado: "Comprado", enviado: "En camino", recibido: "Recibido", devolviendo: "Devolviendo el dinero", reembolsado: "Dinero devuelto" };
export const GIFT_FLOW = ["pagado", "comprado", "enviado", "recibido"] as const;
const ACTIVE: GiftState[] = ["pagado", "comprado", "enviado"];
export const active = (g: Gift) => ACTIVE.includes(g.state) || g.state === "devolviendo";
/** Comisión del cobro que se supone al calcular si un precio deja pérdida. */
export const FEE = 0.1;
export const margin = (price: number, cost: number) => Math.round(price * (1 - FEE) - cost);

const taken = (db: DB, askId: string, now: number) => db.gifts.some((g) => g.askId === askId && (ACTIVE.includes(g.state) || (g.state === "pendiente" && now - g.at < RESERVE)));
export const given = (db: DB, askId: string) => db.gifts.some((g) => g.askId === askId && ACTIVE.includes(g.state));
const fresh = (a: Ask, now: number) => !!a.price && now - (a.pricedAt ?? 0) < PRICE_DAYS * DAY;
/** Unidades libres: el stock menos las reservas que se están pagando. */
const free = (db: DB, productId: string, stock: number, now: number) => stock - db.gifts.filter((g) => g.productId === productId && g.state === "pendiente" && now - g.at < RESERVE).length;
/** Qué falta para poder venderlo. Vacío: se puede. Con plata real solo se venden productos de comercios. */
export function missing(db: DB, a: Ask, now: number, mode: PayMode = "test") {
  const c = db.creators.find((x) => x.handle === a.handle);
  if (!c || a.status !== "quiere" || a.hidden) return "El streamer todavía no lo aceptó";
  if (c.suspended) return "El perfil está suspendido";
  if (c.proof) return "Falta verificar su canal";
  if (!c.pickup) return "El streamer no eligió sucursal de retiro";
  if (a.productId) { const p = db.products.find((x) => x.id === a.productId); return !p || !sellable(db, p) || (mode === "live" && db.merchants.find((m) => m.id === p.merchantId)?.mp?.test) || free(db, p.id, p.stock, now) < 1 ? "El comercio no lo tiene disponible" : ""; }
  if (mode === "live") return "Todavía no hay un comercio que lo venda";
  if (!a.price) return "Falta el precio";
  if (!fresh(a, now)) return "El precio venció: revisalo";
  return "";
}
export const offer = (db: DB, a: Ask, now: number, mode: PayMode = "test") => (missing(db, a, now, mode) || taken(db, a.id, now) ? null : a.productId ? total(db.products.find((p) => p.id === a.productId)!) : a.price!);

const to = (g: Gift, s: GiftState, now: number) => { g.state = s; g.events.push({ s, at: now }); };
const tell = (db: DB, c: Ctx, handle: string, text: string) => { if (db.creators.some((x) => x.handle === handle)) db.notices.unshift({ id: c.id(), handle, text, href: "/panel/regalos", at: c.now, read: false }); };

export function setPrice(db: DB, c: Ctx, i: { id: string; cost: number; price: number; loss: boolean }, actor: string) {
  const a = db.asks.find((x) => x.id === i.id);
  if (!a || a.status !== "quiere") throw new AppError("El streamer todavía no aceptó ese producto.");
  if (margin(i.price, i.cost) < 0 && !i.loss) throw new AppError("Con ese precio perdés plata. Subilo o marcá que lo autorizás.");
  Object.assign(a, { cost: i.cost, price: i.price, pricedAt: c.now });
  log(db, c, actor, margin(i.price, i.cost) < 0 ? "Puso un precio con pérdida autorizada" : "Puso un precio", a.id);
}
export function start(db: DB, c: Ctx, i: { id: string; handle: string; price: number; name: string; message: string }, token: string, mode: PayMode = "test"): Gift {
  const a = db.asks.find((x) => x.id === i.id && x.handle === i.handle), price = a && offer(db, a, c.now, mode);
  if (!a) throw new AppError("Ese producto ya no está en la lista.");
  if (!price) throw new AppError(taken(db, a.id, c.now) ? "Otra persona lo está regalando ahora. Si no termina el pago, se libera en 30 minutos." : "Este producto no se puede regalar por ahora.");
  if (price !== i.price) throw new AppError("El precio cambió. Volvé a cargar la página para ver el nuevo.");
  const bad = moderate(`${i.name} ${i.message}`);
  if (bad) throw new AppError(`${bad}. Cambiá el nombre o el mensaje.`);
  const g: Gift = { id: `rg-${c.id()}`, token, code: `RG${c.code()}`, askId: a.id, handle: a.handle, item: a.item, price, cost: a.cost ?? 0, name: i.name, message: i.message, state: "pendiente", at: c.now, events: [{ s: "pendiente", at: c.now }] };
  const p = a.productId ? db.products.find((x) => x.id === a.productId) : undefined, m = p && db.merchants.find((x) => x.id === p.merchantId);
  if (p && m) Object.assign(g, { item: p.name, cost: 0, productId: p.id, merchantId: m.id, seller: m.name, fee: feeFor(p, m) });
  db.gifts.unshift(g);
  return g;
}

export type Pay = { id: string; ref: string; status: string; amount: number; currency: string; test: boolean };
/** Aplica lo que dice Mercado Pago. Se puede repetir sin efectos. Devuelve el pago que hay que reintegrar, si sobra. */
export function applyPay(db: DB, c: Ctx, p: Pay): { refund?: string } {
  const g = db.gifts.find((x) => x.id === p.ref);
  if (!g) return {};
  if (["refunded", "charged_back"].includes(p.status)) {
    if (g.payId === p.id && g.state !== "reembolsado") { const was = active(g); if (["pagado", "comprado", "devolviendo"].includes(g.state)) restock(db, g, 1); to(g, "reembolsado", c.now); log(db, c, "Mercado Pago", p.status === "charged_back" ? "Contracargo" : "Dinero devuelto", g.code); if (was) tell(db, c, g.handle, `Se canceló un regalo: ${g.item}.`); }
    return {};
  }
  if (p.status !== "approved") return {};
  if (g.payId === p.id) return g.state === "devolviendo" ? { refund: p.id } : {};
  if (p.currency !== "ARS" || p.amount < g.price) { if (g.badPay !== p.id) { g.badPay = p.id; log(db, c, "Mercado Pago", "Pago con otro monto: no se aceptó", g.code); } return { refund: p.id }; }
  if (g.payId) return { refund: p.id }; // Pagó dos veces el mismo regalo.
  g.payId = p.id; if (p.test) g.test = true;
  if (given(db, g.askId) || db.asks.find((x) => x.id === g.askId)?.status !== "quiere" || !db.creators.some((x) => x.handle === g.handle && !x.suspended)) { g.late = true; to(g, "devolviendo", c.now); log(db, c, "Mercado Pago", "Pago tarde: ya no se podía regalar", g.code); return { refund: p.id }; }
  restock(db, g, -1); to(g, "pagado", c.now); log(db, c, "Mercado Pago", "Pago confirmado", g.code); tell(db, c, g.handle, `¡Te regalaron «${g.item}»! Te avisamos cuando salga.`);
  return {};
}
/** El stock del comercio baja al cobrar y vuelve si se devuelve antes de despachar. */
function restock(db: DB, g: Gift, n: number) { if (g.late) return; const p = db.products.find((x) => x.id === g.productId); if (p) p.stock = Math.max(0, p.stock + n); }
const get = (db: DB, id: string) => { const g = db.gifts.find((x) => x.id === id); if (!g) throw new AppError("No encontramos ese regalo."); return g; };
export function step(db: DB, c: Ctx, id: string, s: "comprado" | "enviado", track: string, actor: string) {
  const g = get(db, id);
  if (g.state !== (s === "comprado" ? "pagado" : "comprado")) throw new AppError("Ese regalo ya cambió de estado. Volvé a cargar la página.");
  if (s === "enviado") { g.track = track; tell(db, c, g.handle, `Tu regalo «${g.item}» está en camino a tu sucursal.`); }
  to(g, s, c.now); log(db, c, actor, `Regalo ${GIFT[s].toLowerCase()}`, g.code);
}
export function receive(db: DB, c: Ctx, id: string, handle: string, thanks: string) {
  const g = get(db, id);
  if (g.handle !== handle || g.state !== "enviado") throw new AppError("Ese regalo todavía no salió.");
  if (moderate(thanks)) throw new AppError("Revisá el agradecimiento: no pongas datos de contacto ni enlaces.");
  g.thanks = thanks; to(g, "recibido", c.now); const a = db.asks.find((x) => x.id === g.askId); if (a) a.status = "no"; log(db, c, handle, "Recibió un regalo", g.code);
}
/** El fan se arrepiente. Antes de la compra se devuelve en el acto; después lo resuelve el equipo. */
export function regret(db: DB, c: Ctx, token: string): Gift {
  const g = db.gifts.find((x) => x.token === token);
  if (!g) throw new AppError("No encontramos ese regalo.");
  if (g.state === "pagado") { to(g, "devolviendo", c.now); log(db, c, "fan", "Canceló su regalo", g.code); }
  else if (active(g) && g.state !== "devolviendo") { if (g.asked) throw new AppError("Ya recibimos tu pedido de devolución."); g.asked = c.now; log(db, c, "fan", "Pidió la devolución", g.code); }
  else if (g.state === "recibido" && !g.asked) { g.asked = c.now; log(db, c, "fan", "Pidió la devolución", g.code); }
  else if (g.state !== "devolviendo") throw new AppError("Este regalo no se puede cancelar.");
  return g;
}
export function mustRefund(db: DB, c: Ctx, id: string, actor: string): Gift {
  const g = get(db, id);
  if (!g.payId || g.state === "reembolsado") throw new AppError("Ese regalo no tiene dinero para devolver.");
  if (g.state !== "devolviendo") { to(g, "devolviendo", c.now); log(db, c, actor, "Aprobó una devolución", g.code); }
  return g;
}

const day = (t: number) => new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", timeZone: "America/Argentina/Buenos_Aires" }).format(t);
const events = (g: Gift) => g.events.map((e) => ({ s: e.s, day: day(e.at) }));
/** Lo que ve quien pagó: nada de costos, sucursal ni seguimiento del correo. */
export function fanGift(db: DB, token: string) {
  const g = db.gifts.find((x) => x.token === token), c = g && db.creators.find((x) => x.handle === g.handle);
  return g ? { token: g.token, code: g.code, handle: c ? g.handle : null, to: c?.name ?? "tu streamer", item: g.item, price: g.price, seller: g.seller ?? "", name: g.name, message: g.message, state: g.state, test: !!g.test, asked: !!g.asked, thanks: g.thanks ?? "", events: events(g) } : null;
}
/** Arrepentimiento sin cuenta ni enlace: código del regalo y número de operación de Mercado Pago. */
export function revoke(db: DB, c: Ctx, code: string, operation: string): string {
  const g = db.gifts.find((x) => x.code === code && x.payId === operation);
  if (!g) throw new AppError("No encontramos un pago con ese código y ese número de operación.");
  if (g.revoked) return g.revoked;
  if (g.state !== "reembolsado" && g.state !== "devolviendo" && !g.asked) regret(db, c, g.token);
  g.revoked = `AR-${c.code()}`; log(db, c, "fan", `Arrepentimiento ${g.revoked}`, g.code);
  return g.revoked;
}
/** Lo que ve el comercio: nunca quién lo recibe ni dónde (eso se pide aparte y queda registrado). */
export const merchantGifts = (db: DB, merchantId: string) => db.gifts.filter((g) => g.merchantId === merchantId && g.state !== "pendiente").map((g) => ({ id: g.id, code: g.code, item: g.item, price: g.price, fee: g.fee ?? 0, state: g.state, track: g.track ?? "", test: !!g.test, asked: !!g.asked, day: day(g.at), at: g.at }));
export type MerchantGift = ReturnType<typeof merchantGifts>[number];
/** Lo que ve el streamer: sin precio. */
export const creatorGifts = (db: DB, handle: string) => db.gifts.filter((g) => g.handle === handle && ["pagado", "comprado", "enviado", "recibido"].includes(g.state)).map((g) => ({ id: g.id, item: g.item, from: g.name || "Anónimo", message: g.message, state: g.state, track: g.track ?? "", thanks: g.thanks ?? "", events: events(g) }));
export type CreatorGift = ReturnType<typeof creatorGifts>[number];
/** Lista pública con precio, si se puede regalar. */
export function board(db: DB, handle: string, now: number, mode: PayMode) {
  return db.asks.filter((a) => a.handle === handle && a.status === "quiere" && !a.hidden).sort((a, b) => b.fans.length - a.fans.length || b.at - a.at)
    .map((a) => ({ id: a.id, item: a.item, count: a.fans.length, price: mode === "off" ? null : offer(db, a, now, mode), given: given(db, a.id) }));
}
export type BoardItem = ReturnType<typeof board>[number];
