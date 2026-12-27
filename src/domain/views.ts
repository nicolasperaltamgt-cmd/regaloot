import type { Creator, DB, Order, Status } from "./types";
import { getProduct } from "./engine";
import { tone } from "../config/covers";

/**
 * Proyecciones por rol. Todo lo que sale del servidor pasa por acá:
 * se arma campo por campo (lista blanca), así un dato privado nuevo no se filtra por accidente.
 */
export const LABEL: Record<Status, string> = {
  iniciado: "Pedido iniciado", pagado: "Pago confirmado", preparando: "Preparando regalo", en_camino: "En camino",
  disponible: "Disponible para retirar", retirado: "Retirado", incidencia: "Incidencia", devolucion: "Devolución", reembolsado: "Reembolso",
};

export const publicCreator = (c: Creator) => ({
  handle: c.handle, name: c.name, bio: c.bio, avatar: c.avatar, cover: c.cover, accent: tone(c.accent), niche: c.niche, socials: c.socials, demo: c.demo,
});
export type PublicCreator = ReturnType<typeof publicCreator>;

export function publicProfile(db: DB, handle: string) {
  const c = db.creators.find((x) => x.handle === handle);
  if (!c || c.suspended) return null;
  const mine = db.orders.filter((o) => o.handle === handle);
  return {
    creator: publicCreator(c),
    canReceive: !!c.pointId, verified: !c.proof,
    wishes: db.wishes.filter((w) => w.handle === handle).flatMap((w) => {
      const p = db.products.find((x) => x.id === w.productId);
      if (!p?.active) return [];
      const k = db.campaigns.filter((x) => x.status === "activa" && x.handles.includes(handle) && x.products.includes(p.id) && x.budget - x.spent >= (p.price * x.pct) / 100).sort((a, b) => b.pct - a.pct)[0];
      return [{
        id: w.id, productId: p.id, name: p.name, cat: p.cat, price: p.price, photo: p.photo, featured: w.featured, note: w.note,
        left: w.max - w.got, stock: p.stock > 0, merchant: db.merchants.find((m) => m.id === p.merchantId)!.name,
        sponsor: k ? { brand: brandOf(db, k.sponsorId), pct: k.pct } : null,
      }];
    }),
    thanks: c.privacy.showThanks
      ? mine.filter((o) => o.thanks).slice(0, 8).map((o) => ({ id: o.code, to: c.privacy.showGifters && o.fan.showName ? o.fan.name : "Alguien de la comunidad", product: getProduct(db, o.productId).name, photo: getProduct(db, o.productId).photo, text: o.thanks! }))
      : [],
  };
}
export type Profile = NonNullable<ReturnType<typeof publicProfile>>;
export type WishView = Profile["wishes"][number];

export const brandOf = (db: DB, id: string) => db.users.find((u) => u.ref === id && u.role === "sponsor")?.name ?? "Marca";

/** Comprador: estado general y nada de logística. Las fechas van sin hora. */
export function fanOrder(db: DB, token: string) {
  const o = db.orders.find((x) => x.token === token);
  if (!o) return null;
  const p = getProduct(db, o.productId);
  const c = db.creators.find((x) => x.handle === o.handle)!;
  const claim = db.claims.find((k) => k.orderId === o.id);
  return {
    code: o.code, token: o.token, status: o.status, events: o.events.map((e) => ({ s: e.s, day: day(e.at) })), costs: o.costs, variant: o.variant,
    product: { name: p.name, photo: p.photo }, creator: { handle: c.handle, name: c.name, avatar: c.avatar, accent: tone(c.accent) },
    message: o.message, inReview: o.hidden, showName: o.fan.showName, thanks: o.thanks,
    claim: claim ? { reason: claim.reason, status: claim.status, want: claim.want } : null,
  };
}
export type FanOrder = NonNullable<ReturnType<typeof fanOrder>>;

/** Creador: ve su punto, pero nunca el email del comprador. El código se pide aparte. */
export function creatorOrder(db: DB, o: Order) {
  const p = getProduct(db, o.productId);
  const claim = db.claims.find((k) => k.orderId === o.id);
  return {
    id: o.id, code: o.code, status: o.status, events: o.events, product: p.name, photo: p.photo, price: p.price, value: o.costs.price, variant: o.variant,
    from: o.fan.showName ? o.fan.name : "Anónimo", message: o.message, hidden: o.hidden, flagged: o.flagged, thanks: o.thanks,
    point: db.points.find((x) => x.id === o.pointId)?.name ?? "", hasCode: !!o.pickup, demo: o.demo,
    claim: claim ? { reason: claim.reason, status: claim.status, want: claim.want, at: claim.events[0].at } : null,
  };
}
export type CreatorOrder = ReturnType<typeof creatorOrder>;

/** Comercio: qué despachar y cuánto cobra. No sabe para quién es ni a qué punto va. */
export function merchantOrder(db: DB, o: Order) {
  const p = getProduct(db, o.productId);
  return { id: o.id, code: o.code, status: o.status, at: o.events[0].at, product: p.name, photo: p.photo, variant: o.variant, price: o.costs.price, commission: o.commission, net: o.costs.price - o.commission, demo: o.demo };
}
export type MerchantOrder = ReturnType<typeof merchantOrder>;

export const day = (t: number) => new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", timeZone: "America/Argentina/Buenos_Aires" }).format(t).replace(".", "");
export const WEEK = 7 * 864e5;
/** Suma por ventanas móviles de 7 días; la última termina ahora. */
export function weekly<T>(rows: T[], at: (r: T) => number, val: (r: T) => number, now: number, n = 8) {
  const out = Array.from({ length: n }, (_, i) => ({ label: day(now - (n - 1 - i) * WEEK), value: 0 }));
  for (const r of rows) { const i = n - 1 - Math.floor((now - at(r)) / WEEK); if (i >= 0 && i < n) out[i].value += val(r); }
  return out;
}
export const publicPoint = (p: DB["points"][number]) => ({ id: p.id, name: p.name, kind: p.kind, zone: p.zone, hours: p.hours, late: p.late, weekend: p.weekend, x: p.x, y: p.y });
