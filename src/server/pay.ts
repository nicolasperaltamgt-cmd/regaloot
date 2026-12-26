import "server-only";
import type { Pay } from "@/domain/gifts";
import { RESERVE } from "@/domain/gifts";
import type { Gift } from "@/domain/types";
import { demoMode } from "./mode";

/** Mercado Pago (Checkout Pro). La clave vive solo en el servidor y la tarjeta se carga en la página de Mercado Pago. */
const token = process.env.MP_ACCESS_TOKEN, api = process.env.MP_API_URL || "https://api.mercadopago.com";
export const payOn = !demoMode && !!token;
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3220").replace(/\/$/, "");

async function mp(path: string, body?: object, key?: string) {
  const r = await fetch(api + path, { method: body ? "POST" : "GET", cache: "no-store", signal: AbortSignal.timeout(12_000), body: body && JSON.stringify(body), headers: { authorization: `Bearer ${token}`, "content-type": "application/json", ...(key ? { "x-idempotency-key": key } : {}) } });
  if (!r.ok) throw Object.assign(new Error(`Mercado Pago respondió ${r.status}`), { status: r.status });
  return r.json();
}
type Raw = { id: number | string; external_reference?: string | null; status: string; transaction_amount: number; currency_id: string; live_mode?: boolean };
const clean = (p: Raw): Pay => ({ id: String(p.id), ref: p.external_reference ?? "", status: p.status, amount: p.transaction_amount, currency: p.currency_id, test: p.live_mode === false });

/** Crea el cobro y devuelve la dirección donde se paga. Vence junto con la reserva; no acepta cupones que se pagan después. */
export async function createCheckout(g: Gift): Promise<string> {
  const site = siteUrl(), https = site.startsWith("https://"), back = `${site}/regalo/${g.token}`;
  const r = await mp("/checkout/preferences", {
    items: [{ id: g.id, title: `Regalo: ${g.item}`, quantity: 1, unit_price: g.price, currency_id: "ARS" }], external_reference: g.id, statement_descriptor: "REGALOOT", binary_mode: true,
    back_urls: { success: back, pending: back, failure: back }, ...(https ? { auto_return: "approved", notification_url: `${site}/api/pagos/mercadopago?source_news=webhooks` } : {}),
    payment_methods: { excluded_payment_types: [{ id: "ticket" }, { id: "atm" }] }, expires: true, expiration_date_from: new Date(g.at - 60_000).toISOString(), expiration_date_to: new Date(g.at + RESERVE).toISOString(),
  }, g.id);
  if (typeof r.init_point !== "string") throw new Error("Mercado Pago no devolvió el enlace de pago.");
  return r.init_point;
}
export async function getPay(id: string): Promise<Pay | null> { try { return clean(await mp(`/v1/payments/${id}`)); } catch (e) { if ((e as { status?: number }).status === 404) return null; throw e; } }
export async function findPays(ref: string): Promise<Pay[]> {
  const r = await mp(`/v1/payments/search?sort=date_created&criteria=desc&external_reference=${encodeURIComponent(ref)}&range=date_created&begin_date=NOW-90DAYS&end_date=NOW`), x = Array.isArray(r) ? r[0] : r;
  return ((x?.results ?? []) as Raw[]).map(clean).filter((p) => p.ref === ref);
}
/** Siempre devuelve el total. Repetirlo con el mismo pago no devuelve dos veces. */
export async function refundPay(id: string) { await mp(`/v1/payments/${id}/refunds`, {}, `regaloot-total-${id}`); }
