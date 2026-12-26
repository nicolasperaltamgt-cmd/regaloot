import "server-only";
import { createHash } from "node:crypto";
import { open, seal } from "./mp-crypto";
import { store } from "./store";

/** Cuentas de Mercado Pago de los comercios (OAuth con PKCE). Las claves se guardan cifradas con MP_TOKEN_KEY. */
const api = () => process.env.MP_API_URL || "https://api.mercadopago.com";
const authUrl = () => process.env.MP_AUTH_URL || "https://auth.mercadopago.com.ar/authorization";
export const connectReady = () => !!process.env.MP_CLIENT_ID && !!process.env.MP_CLIENT_SECRET && (process.env.MP_TOKEN_KEY?.length ?? 0) >= 32;
export function authorizeUrl(state: string, verifier: string, redirect: string) {
  const q = new URLSearchParams({ response_type: "code", client_id: process.env.MP_CLIENT_ID!, platform_id: "mp", state, redirect_uri: redirect, code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256" });
  return `${authUrl()}?${q}`;
}
type Token = { access_token: string; refresh_token: string; expires_in: number; user_id: number | string };
async function token(body: Record<string, string>): Promise<Token> {
  const r = await fetch(`${api()}/oauth/token`, { method: "POST", cache: "no-store", signal: AbortSignal.timeout(12_000), headers: { "content-type": "application/json" }, body: JSON.stringify({ client_id: process.env.MP_CLIENT_ID, client_secret: process.env.MP_CLIENT_SECRET, ...body }) });
  if (!r.ok) throw new Error(`Mercado Pago respondió ${r.status} al pedir la clave`);
  return r.json();
}
/** Las cuentas de prueba de Mercado Pago traen la etiqueta test_user. Si no se puede saber, se toma como real. */
export async function isTestAccount(access: string) {
  if (access.startsWith("TEST-")) return true;
  const r = await fetch(`${api()}/users/me`, { cache: "no-store", signal: AbortSignal.timeout(12_000), headers: { authorization: `Bearer ${access}` } });
  return r.ok && (((await r.json()) as { tags?: string[] }).tags ?? []).includes("test_user");
}
const pack = async (t: Token) => ({ userId: String(t.user_id), access: seal(t.access_token), refresh: seal(t.refresh_token), expires: Date.now() + t.expires_in * 1000, test: await isTestAccount(t.access_token) });
export async function link(merchantId: string, code: string, verifier: string, redirect: string, testOnly: boolean) {
  const mp = await pack(await token({ grant_type: "authorization_code", code, code_verifier: verifier, redirect_uri: redirect }));
  if (testOnly && !mp.test) throw new Error("En la beta solo se pueden vincular cuentas de prueba.");
  await store.mutate((db, c) => { const m = db.merchants.find((x) => x.id === merchantId)!; m.mp = mp; db.audit.unshift({ id: c.id(), at: c.now, actor: m.name, action: "Vinculó Mercado Pago", target: m.id }); });
}
/** Clave vigente del comercio; se renueva sola cuando le queda menos de una semana. */
export async function sellerToken(merchantId: string) {
  const mp = (await store.read()).merchants.find((x) => x.id === merchantId)?.mp;
  if (!mp) throw new Error("El comercio no tiene Mercado Pago vinculado.");
  if (mp.expires - Date.now() > 7 * 864e5) return { token: open(mp.access), test: mp.test };
  const next = await pack(await token({ grant_type: "refresh_token", refresh_token: open(mp.refresh) }));
  await store.mutate((db) => { const m = db.merchants.find((x) => x.id === merchantId); if (m?.mp) m.mp = next; });
  return { token: open(next.access), test: next.test };
}
