import { applyById } from "@/server/gifts";
import { ip, limited } from "@/server/auth";
import { payOn } from "@/server/pay";
/** Aviso de Mercado Pago. Solo trae un número: el pago se consulta después con nuestra clave, así un aviso falso no cambia nada. */
export async function POST(req: Request) {
  if (!payOn) return new Response(null, { status: 404 });
  if (await limited(`mp:${await ip()}`, 300)) return new Response(null, { status: 429 });
  const q = new URL(req.url).searchParams, b = await req.json().catch(() => null) as { type?: string; data?: { id?: unknown } } | null;
  const type = q.get("type") ?? q.get("topic") ?? b?.type, id = String(q.get("data.id") ?? b?.data?.id ?? "");
  if (type !== "payment" || !/^\d{1,30}$/.test(id)) return Response.json({ ok: true });
  try { await applyById(id); } catch (e) { console.error("aviso de pago", (e as Error).message); return new Response(null, { status: 500 }); } // Con error, Mercado Pago reintenta.
  return Response.json({ ok: true });
}
