import "server-only";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Role, User } from "@/domain/types";
import { cloudOn, rpc } from "./cloud";
import { demoMode } from "./mode";
import { store } from "./store";

const NAME = "regaloot_sesion", DAYS = 7;
export { demoMode };
const g = globalThis as { __rgsecret?: string; __rghits?: Map<string, number[]> };
function secret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (!demoMode) throw new Error("Falta SESSION_SECRET.");
  return (g.__rgsecret ??= randomBytes(32).toString("hex"));
}
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

export function hash(pw: string) { const salt = randomBytes(16).toString("hex"); return `${salt}:${scryptSync(pw, salt, 32).toString("hex")}`; }
/** De los enlaces de un solo uso se guarda la huella, nunca el enlace. */
export const mark = (t: string) => createHash("sha256").update(t).digest("hex");
export function check(pw: string, stored = "") {
  const [salt, h] = stored.split(":");
  if (!salt || !h) return false;
  return timingSafeEqual(scryptSync(pw, salt, 32), Buffer.from(h, "hex"));
}

export async function openSession(id: string) {
  const v = `${id}.${Date.now() + DAYS * 864e5}`;
  (await cookies()).set(NAME, `${v}.${sign(v)}`, { httpOnly: true, sameSite: "lax", secure: process.env.COOKIE_SECURE === "true", path: "/", maxAge: DAYS * 86400 });
}
export async function closeSession() { (await cookies()).delete(NAME); }

export async function me(): Promise<User | null> {
  const [id, exp, sig] = ((await cookies()).get(NAME)?.value ?? "").split(".");
  if (!id || !exp || !sig) return null;
  const good = Buffer.from(sign(`${id}.${exp}`)), got = Buffer.from(sig);
  if (good.length !== got.length || !timingSafeEqual(good, got) || Number(exp) < Date.now()) return null;
  const u = (await store.read()).users.find((x) => x.id === id);
  return u && !u.blocked && Number(exp) - DAYS * 864e5 >= (u.since ?? 0) ? u : null; // Al cambiar la contraseña se cierran las sesiones viejas.
}
export const home: Record<Role, string> = { creador: "/panel", comercio: "/comercio", sponsor: "/sponsor", admin: "/admin" };
/** Para páginas: sin sesión va a ingresar; con otro rol, a su propio panel. */
export async function requireRole(role: Role) {
  const u = await me();
  if (!u) redirect(`/ingresar?rol=${role}`);
  if (u.role !== role) redirect(home[u.role]);
  return u;
}

/** Ventana deslizante en memoria y, con la base online, también compartida entre servidores. */
export async function limited(key: string, max: number, ms = 60_000) {
  const m = (g.__rghits ??= new Map<string, number[]>()), now = Date.now();
  const hits = (m.get(key) ?? []).filter((t) => now - t < ms);
  hits.push(now); m.set(key, hits);
  // Si crece, sacamos solo las claves ya vencidas (no las activas): así nadie puede borrar los contadores de todos llenando el mapa.
  if (m.size > 5000) for (const [k, v] of m) { if (v.every((t) => now - t >= ms)) m.delete(k); if (m.size <= 5000) break; }
  if (hits.length > max) return true;
  return !demoMode && cloudOn ? rpc<boolean>("rg_limite", { k: sign(`limite:${key}`), maximo: max, ms }) : false;
}
/** Dueño provisorio de las fotos que se suben antes de terminar el alta. Lleva la huella de la dirección, nunca la dirección. */
export const guestId = (addr: string) => `alta-${sign(`foto:${addr}`).slice(0, 24)}`;
export async function ip() { const h = await headers(), nf = process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME ? h.get("x-nf-client-connection-ip") : null; if (nf) return nf;
  // En Render, Cloudflare pone esta cabecera y pisa la que mande el visitante. La primera de x-forwarded-for se puede falsear.
  if (process.env.RENDER) return h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "render";
  return h.get("x-forwarded-for")?.split(",")[0].trim() || "local"; }
