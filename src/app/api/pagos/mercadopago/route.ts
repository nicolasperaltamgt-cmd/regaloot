import { ip, limited } from "@/server/auth";
import { applyById } from "@/server/gifts";
import { validSignature } from "@/server/mp-crypto";
import { demoMode } from "@/server/mode";
/** Aviso de Mercado Pago. Solo trae un número: el pago se consulta después con la clave del servidor. */
export async function POST(req: Request) {
  // Se atienden avisos aunque se haya pausado el cobro: puede haber reembolsos o contracargos de ventas anteriores.
  if (demoMode || !(process.env.MP_ACCESS_TOKEN || process.env.MP_CLIENT_ID)) return new Response(null, { status: 404 });
  if (await limited(`mp:${await ip()}`, 300)) return new Response(null, { status: 429 });
  const q = new URL(req.url).searchParams, b = await req.json().catch(() => null) as { type?: string; data?: { id?: unknown } } | null;
  const type = q.get("type") ?? q.get("topic") ?? b?.type, id = String(q.get("data.id") ?? b?.data?.id ?? ""), m = q.get("m") ?? undefined;
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (secret && !validSignature(secret, req.headers.get("x-signature"), req.headers.get("x-request-id"), q.get("data.id") ?? "")) return new Response(null, { status: 401 });
  if (type !== "payment" || !/^\d{1,30}$/.test(id) || (m && !/^[\w-]{1,64}$/.test(m))) return Response.json({ ok: true });
  try { await applyById(id, m); } catch (e) { console.error("aviso de pago", (e as Error).message); return new Response(null, { status: 500 }); } // Con error, Mercado Pago reintenta.
  return Response.json({ ok: true });
}
