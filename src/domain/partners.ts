import type { Ctx } from "./engine";
import { log } from "./engine";
import { AppError, type DB, type Merchant, type Product } from "./types";

export const TAX = { monotributo: "Monotributo", responsable_inscripto: "Responsable inscripto", exento: "Exento" } as const;
export const DEFAULT_COMMISSION = 10;

/** CUIT con dígito verificador. No confirma que exista: eso se revisa a mano en ARCA. */
export function validCuit(x: string) {
  const d = x.replace(/[-\s]/g, "");
  if (!/^\d{11}$/.test(d)) return false;
  const sum = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2].reduce((n, w, i) => n + w * +d[i], 0), v = 11 - (sum % 11);
  return +d[10] === (v === 11 ? 0 : v);
}
export type Application = { name: string; legalName: string; cuit: string; taxStatus: keyof typeof TAX; phone: string; about: string; shipping: string; returns: string };
export function apply(db: DB, c: Ctx, a: Application): Merchant {
  const cuit = a.cuit.replace(/[-\s]/g, "");
  if (db.merchants.some((m) => m.cuit === cuit)) throw new AppError("Ya hay una solicitud con ese CUIT.");
  const m: Merchant = { ...a, cuit, id: `m-${c.id()}`, commission: DEFAULT_COMMISSION, status: "pendiente", at: c.now };
  db.merchants.push(m);
  log(db, c, m.name, "Pidió sumarse como comercio", m.id);
  return m;
}
export const getMerchant = (db: DB, id: string) => { const m = db.merchants.find((x) => x.id === id); if (!m) throw new AppError("No encontramos ese comercio."); return m; };
export function review(db: DB, c: Ctx, id: string, status: "aprobado" | "rechazado" | "suspendido", commission: number, actor: string) {
  const m = getMerchant(db, id);
  m.status = status; m.commission = commission;
  log(db, c, actor, `Comercio ${status}, comisión ${commission} %`, m.id);
}
/** Vendible: comercio aprobado y con Mercado Pago vinculado, producto activo y con stock. */
export function sellable(db: DB, p: Product) {
  const m = db.merchants.find((x) => x.id === p.merchantId);
  return p.active && p.stock > 0 && m?.status === "aprobado" && !!m.mp;
}
export const total = (p: Product) => p.price + (p.shipCost ?? 0);
/** La comisión sale del producto, no del envío. */
export const feeFor = (p: Product, m: Merchant) => Math.round((p.price * m.commission) / 100);
export const catalog = (db: DB, cat = "") => db.products.filter((p) => sellable(db, p) && (!cat || p.cat === cat)).map((p) => productView(db, p));
export function productView(db: DB, p: Product) {
  const m = getMerchant(db, p.merchantId);
  return { id: p.id, name: p.name, cat: p.cat, desc: p.desc, photo: p.photo, price: p.price, shipCost: p.shipCost ?? 0, total: total(p), available: sellable(db, p), merchant: m.name, shipping: m.shipping ?? "", returns: m.returns ?? "" };
}
export type ProductView = ReturnType<typeof productView>;
