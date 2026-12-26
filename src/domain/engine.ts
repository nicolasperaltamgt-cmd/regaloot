import { AppError, FLOW, type Campaign, type ClaimStatus, type DB, type Order, type Reason, type Status } from "./types";
import { split } from "./finance";
import { moderate } from "./moderation";

/** Reglas de negocio puras: reciben la base, la modifican o lanzan AppError. Sin red, sin cookies, sin reloj propio. */
export type Ctx = { now: number; id: () => string; code: () => string };

const find = <T,>(x: T | undefined, msg: string): T => { if (!x) throw new AppError(msg); return x; };
export const getOrder = (db: DB, id: string) => find(db.orders.find((o) => o.id === id), "No encontramos ese pedido.");
export const getProduct = (db: DB, id: string) => find(db.products.find((p) => p.id === id), "No encontramos ese producto.");
export const getCreator = (db: DB, h: string) => find(db.creators.find((c) => c.handle === h), "No encontramos a ese creador.");

export function log(db: DB, c: Ctx, actor: string, action: string, target: string) {
  db.audit.unshift({ id: c.id(), at: c.now, actor, action, target });
  db.audit.length = Math.min(db.audit.length, 500);
}
function notify(db: DB, c: Ctx, handle: string, text: string, href: string) {
  db.notices.unshift({ id: c.id(), handle, text, href, at: c.now, read: false });
}

export function campaignFor(db: DB, handle: string, productId: string): { campaign: Campaign; pays: number } | null {
  const price = getProduct(db, productId).price;
  let best: { campaign: Campaign; pays: number } | null = null;
  for (const k of db.campaigns) {
    if (k.status !== "activa" || !k.products.includes(productId) || !k.handles.includes(handle)) continue;
    const pays = Math.round((price * k.pct) / 100);
    if (k.budget - k.spent >= pays && pays > (best?.pays ?? 0)) best = { campaign: k, pays };
  }
  return best;
}

export function quote(db: DB, handle: string, productId: string) {
  const p = getProduct(db, productId);
  const m = find(db.merchants.find((x) => x.id === p.merchantId), "Comercio no disponible.");
  const k = campaignFor(db, handle, productId);
  return { ...split(db.finance, p.price, m.commission, k?.pays), campaign: k?.campaign ?? null };
}

export type NewOrder = { handle: string; productId: string; variant: string; message: string; name: string; email: string; showName: boolean };
export function placeOrder(db: DB, c: Ctx, i: NewOrder, token: string): Order {
  const cr = getCreator(db, i.handle);
  const p = getProduct(db, i.productId);
  const w = db.wishes.find((x) => x.handle === i.handle && x.productId === i.productId);
  if (i.showName && !i.name.trim()) throw new AppError("Escribí tu nombre o elegí regalar como anónimo.");
  if (cr.suspended) throw new AppError("Este perfil no está recibiendo regalos.");
  if (!w) throw new AppError("Este producto ya no está en la lista.");
  if (w.got >= w.max) throw new AppError("Alguien se te adelantó: este regalo ya fue enviado.");
  if (!p.active || p.stock < 1) throw new AppError("Este producto se quedó sin stock.");
  if (!cr.pointId) throw new AppError("El creador todavía no puede recibir regalos.");
  if (p.variants.length && !p.variants.includes(i.variant)) throw new AppError("Elegí una variante.");
  const q = quote(db, i.handle, i.productId);
  if (q.margin < 0 && !db.finance.allowNegative) throw new AppError("Esta operación necesita revisión del equipo de Regaloot. Probá con otro regalo.");
  const flagged = i.message ? moderate(i.message) ?? null : null;
  const nameFlag = i.showName ? moderate(i.name) : null;
  w.got++; p.stock--;
  if (q.campaign) q.campaign.spent += q.costs.sponsor;
  const o: Order = {
    id: c.id(), code: `RL-${c.code().slice(0, 5)}`, token, handle: i.handle, productId: p.id, variant: i.variant, merchantId: p.merchantId,
    costs: q.costs, commission: q.commission, margin: q.margin, campaignId: q.campaign?.id ?? null,
    fan: { name: i.showName ? i.name : "", email: i.email, showName: i.showName && !nameFlag }, message: i.message, flagged, hidden: !!flagged,
    status: "pagado", events: [{ s: "iniciado", at: c.now }, { s: "pagado", at: c.now }], pointId: cr.pointId, pickup: null, thanks: null, demo: false,
  };
  db.orders.unshift(o);
  const who = o.fan.showName ? o.fan.name : "Alguien";
  notify(db, c, i.handle, `${who} te regaló ${p.name}.`, "/panel/regalos");
  db.alerts.push({ id: c.id(), handle: i.handle, fan: o.fan.showName ? o.fan.name : "Anónimo", product: p.name, photo: p.photo, message: flagged || !cr.privacy.acceptMessages ? "" : i.message, at: c.now });
  if (db.alerts.length > 200) db.alerts.splice(0, db.alerts.length - 200);
  log(db, c, "comprador", "Compra simulada", o.code);
  return o;
}

export function setStatus(db: DB, c: Ctx, o: Order, s: Status) {
  o.status = s; o.events.push({ s, at: c.now });
  if (s === "disponible") {
    o.pickup = c.code();
    notify(db, c, o.handle, `${getProduct(db, o.productId).name} está disponible para retirar.`, "/panel/regalos");
  }
  if (s === "retirado" || s === "reembolsado") o.pickup = null;
}

/** Avanza un paso por el camino feliz. */
export function advance(db: DB, c: Ctx, o: Order, actor: string, allowed: Status[]) {
  const next = FLOW[(FLOW as readonly string[]).indexOf(o.status) + 1];
  if (!(FLOW as readonly string[]).includes(o.status) || !next || !allowed.includes(next)) throw new AppError("Ese cambio de estado no está permitido.");
  setStatus(db, c, o, next);
  log(db, c, actor, `Pedido a «${next.replace("_", " ")}»`, o.code);
}

function refund(db: DB, c: Ctx, o: Order, restock: boolean) {
  setStatus(db, c, o, "reembolsado");
  const w = db.wishes.find((x) => x.handle === o.handle && x.productId === o.productId);
  if (w) w.got = Math.max(0, w.got - 1);
  if (restock) { const p = db.products.find((x) => x.id === o.productId); if (p) p.stock++; }
  const k = db.campaigns.find((x) => x.id === o.campaignId);
  if (k) k.spent = Math.max(0, k.spent - o.costs.sponsor);
}

const beforeShip: Status[] = ["pagado", "preparando"];
export const canCancel = (o: Pick<Order, "status">) => beforeShip.includes(o.status);
export function reasonsFor(status: Status): Reason[] {
  if (beforeShip.includes(status)) return ["rechazo"];
  if (status === "disponible") return ["danado", "equivocado", "cambio"];
  if (status === "retirado") return ["danado", "equivocado", "cambio"];
  return [];
}

export function openClaim(db: DB, c: Ctx, o: Order, by: "fan" | "creador" | "admin", reason: Reason, detail: string, want: "reembolso" | "cambio", photos: string[]) {
  if (db.claims.some((x) => x.orderId === o.id && (x.status === "abierto" || x.status === "aprobado"))) throw new AppError("Este pedido ya tiene un reclamo en curso.");
  const direct = reason === "cancelacion" || reason === "rechazo";
  if (by === "creador" && !reasonsFor(o.status).includes(reason)) throw new AppError("Ese motivo no corresponde al estado actual del pedido.");
  if (by === "fan" && (reason !== "cancelacion" || !canCancel(o))) throw new AppError("El regalo ya fue despachado. Escribinos desde Ayuda.");
  if (by === "admin" && (reason !== "no_retirado" || o.status !== "disponible")) throw new AppError("Solo se puede marcar como no retirado un pedido disponible.");
  const claim = {
    id: c.id(), orderId: o.id, reason, by, detail, photos, want: direct ? "reembolso" as const : want,
    status: (direct ? "resuelto" : "abierto") as ClaimStatus, events: [{ s: "abierto" as ClaimStatus, at: c.now }],
  };
  db.claims.unshift(claim);
  if (direct) { claim.events.push({ s: "resuelto", at: c.now }); refund(db, c, o, true); }
  else setStatus(db, c, o, "incidencia");
  log(db, c, by, `Reclamo: ${reason.replace("_", " ")}`, o.code);
  return claim;
}

export function stepClaim(db: DB, c: Ctx, id: string, to: "aprobado" | "resuelto" | "rechazado", actor: string) {
  const k = find(db.claims.find((x) => x.id === id), "No encontramos ese reclamo.");
  const o = getOrder(db, k.orderId);
  const ok = (k.status === "abierto" && to !== "resuelto") || (k.status === "aprobado" && to === "resuelto");
  if (!ok) throw new AppError("Ese cambio no está permitido.");
  k.status = to; k.events.push({ s: to, at: c.now });
  if (to === "aprobado") setStatus(db, c, o, "devolucion");
  if (to === "rechazado") {
    const prev = [...o.events].reverse().find((e) => e.s === "retirado" || e.s === "disponible")?.s ?? "disponible";
    setStatus(db, c, o, prev);
  }
  if (to === "resuelto") {
    if (k.want === "cambio") setStatus(db, c, o, "preparando");
    else refund(db, c, o, k.reason === "no_retirado");
  }
  log(db, c, actor, `Reclamo ${to}`, o.code);
}
