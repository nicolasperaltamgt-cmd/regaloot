import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { me } from "@/server/auth";
import { authorizeUrl, connectReady } from "@/server/mp-auth";
import { seal } from "@/server/mp-crypto";
import { siteUrl } from "@/server/pay";
import { store } from "@/server/store";

/** El comercio aprobado sale a Mercado Pago a autorizar la conexión. */
export async function GET() {
  const u = await me();
  if (u?.role !== "comercio") redirect("/ingresar?rol=comercio");
  if (!connectReady() || (await store.read()).merchants.find((m) => m.id === u.ref)?.status !== "aprobado") redirect("/comercio?mp=no-disponible");
  const state = randomBytes(18).toString("base64url"), verifier = randomBytes(48).toString("base64url");
  (await cookies()).set("regaloot_mp", seal(JSON.stringify({ state, verifier, u: u.id })), { httpOnly: true, sameSite: "lax", secure: process.env.COOKIE_SECURE === "true", path: "/api/pagos/mercadopago", maxAge: 600 });
  redirect(authorizeUrl(state, verifier, `${siteUrl()}/api/pagos/mercadopago/callback`));
}
