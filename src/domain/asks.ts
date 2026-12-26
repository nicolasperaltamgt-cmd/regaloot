import type { Ctx } from "./engine";
import { log } from "./engine";
import { given } from "./gifts";
import { moderate } from "./moderation";
import { AppError, type Ask, type Creator, type DB } from "./types";

/** Pedidos: un fan propone un producto (cualquiera) para un streamer, esté o no en Regaloot. No guarda datos del fan. */
export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const user = (s = "") => s.trim().toLowerCase().replace(/^@/, "");
const names = (c: Creator) => Object.values(c.socials).map((x) => user(x)).filter(Boolean);
const MAX = 300;

export function creatorFor(db: DB, who: string) {
  return db.creators.find((c) => c.handle === who) ?? db.creators.find((c) => !c.proof && !c.suspended && names(c).includes(who));
}
const clean = (item: string) => {
  const bad = moderate(item);
  if (bad) throw new AppError(`${bad}. Escribí solo el nombre del producto.`);
  if (norm(item).length < 3) throw new AppError("Escribí qué producto le regalarías.");
};
function find(db: DB, handle: string, item: string) { const k = norm(item); return db.asks.find((a) => a.handle === handle && norm(a.item) === k); }

export function addAsk(db: DB, c: Ctx, i: { who: string; item: string }, fan: string) {
  const cr = creatorFor(db, i.who), handle = cr?.handle ?? i.who;
  if (cr?.suspended) throw new AppError("Este perfil no está recibiendo pedidos.");
  if (moderate(i.who.replace(/_/g, " "))) throw new AppError("Revisá el usuario del streamer.");
  clean(i.item);
  let a = find(db, handle, i.item);
  if (a?.hidden) throw new AppError("Ese pedido no se puede enviar.");
  if (a?.fans.includes(fan)) throw new AppError("Ya se lo pediste. ¡Gracias!");
  if (a) a.fans.push(fan);
  else {
    if (db.asks.filter((x) => x.handle === handle).length >= MAX) throw new AppError("Este streamer ya tiene muchísimos pedidos. Sumate a uno que ya esté.");
    a = { id: c.id(), handle, item: i.item, fans: [fan], own: false, status: "nuevo", hidden: false, at: c.now };
    db.asks.unshift(a);
    if (cr && !db.notices.some((n) => n.handle === handle && !n.read && n.href === "/panel/wishlist")) db.notices.unshift({ id: c.id(), handle, text: "Tenés pedidos nuevos de tu comunidad.", href: "/panel/wishlist", at: c.now, read: false });
  }
  return { handle, name: cr?.name ?? null, item: a.item, count: a.fans.length };
}
export function addOwn(db: DB, c: Ctx, handle: string, item: string) {
  clean(item);
  const a = find(db, handle, item);
  if (a?.status === "quiere") throw new AppError("Ya está en tu lista.");
  if (a) { a.status = "quiere"; return; }
  if (db.asks.filter((x) => x.handle === handle && x.status === "quiere").length >= 60) throw new AppError("Tu lista llegó al máximo de 60 productos.");
  db.asks.unshift({ id: c.id(), handle, item, fans: [], own: true, status: "quiere", hidden: false, at: c.now });
}
export function answer(db: DB, handle: string, id: string, to: "quiere" | "no") {
  const a = db.asks.find((x) => x.id === id && x.handle === handle);
  if (!a) throw new AppError("No encontramos ese pedido.");
  if (to === "no" && given(db, a.id)) throw new AppError("Ya te lo están regalando: esperá a que llegue.");
  if (to === "no" && a.own && !a.fans.length) db.asks.splice(db.asks.indexOf(a), 1); else a.status = to;
}
/** Pedidos que ya esperan a alguien por su nombre de usuario o el de sus redes. */
export const waiting = (db: DB, c: Creator) => db.asks.filter((a) => !a.hidden && !a.own && (a.handle === c.handle || (names(c).includes(a.handle) && !db.creators.some((x) => x.handle === a.handle))));
/** Al aprobar el canal pasan a su perfil los pedidos hechos con su usuario de otra red. */
export function verify(db: DB, c: Ctx, cr: Creator, actor: string) {
  for (const a of waiting(db, cr)) if (a.handle !== cr.handle) {
    const same = find(db, cr.handle, a.item);
    if (same) { same.fans = [...new Set([...same.fans, ...a.fans])]; db.asks.splice(db.asks.indexOf(a), 1); } else a.handle = cr.handle;
  }
  delete cr.proof;
  db.notices.unshift({ id: c.id(), handle: cr.handle, text: "Verificamos tu canal. Ya podés sacar el código de tu biografía.", href: "/panel", at: c.now, read: false });
  log(db, c, actor, "Verificó un canal", cr.handle);
}
export const askView = (a: Ask) => ({ id: a.id, item: a.item, count: a.fans.length });
export type AskView = ReturnType<typeof askView>;
const top = (l: Ask[]) => [...l].sort((a, b) => b.fans.length - a.fans.length || b.at - a.at).map(askView);
export const listed = (db: DB, handle: string) => top(db.asks.filter((a) => a.handle === handle && a.status === "quiere" && !a.hidden));
export const fresh = (db: DB, handle: string) => top(db.asks.filter((a) => a.handle === handle && a.status === "nuevo" && !a.hidden));
