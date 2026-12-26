import { ip, limited, me } from "@/server/auth";
import { store } from "@/server/store";

/** Derecho de acceso (Ley 25.326): cada cuenta descarga lo suyo. Sin contraseñas, claves ni datos de terceros. */
export async function GET() {
  const u = await me();
  if (!u) return new Response(null, { status: 401 });
  if (await limited(`datos:${u.id}:${await ip()}`, 5)) return new Response(null, { status: 429 });
  const db = await store.read(), out: Record<string, unknown> = { cuenta: { email: u.email, nombre: u.name, tipo: u.role } };
  if (u.role === "creador") {
    const c = db.creators.find((x) => x.handle === u.ref);
    if (c) { const { alert: _, ...perfil } = c; out.perfil = perfil; }
    out.lista = db.asks.filter((a) => a.handle === u.ref).map((a) => ({ producto: a.item, estado: a.status, personas: a.fans.length }));
    out.regalos = db.gifts.filter((g) => g.handle === u.ref && g.state !== "pendiente").map((g) => ({ codigo: g.code, producto: g.item, de: g.name, mensaje: g.message, estado: g.state }));
  }
  if (u.role === "comercio") {
    const m = db.merchants.find((x) => x.id === u.ref);
    if (m) { const { mp, ...datos } = m; out.comercio = { ...datos, mercadoPagoVinculado: !!mp }; }
    out.productos = db.products.filter((p) => p.merchantId === u.ref);
    out.ventas = db.gifts.filter((g) => g.merchantId === u.ref && g.state !== "pendiente").map((g) => ({ codigo: g.code, producto: g.item, total: g.price, comision: g.fee, estado: g.state }));
  }
  return new Response(JSON.stringify(out, null, 2), { headers: { "content-type": "application/json; charset=utf-8", "content-disposition": 'attachment; filename="regaloot-mis-datos.json"', "cache-control": "no-store" } });
}
