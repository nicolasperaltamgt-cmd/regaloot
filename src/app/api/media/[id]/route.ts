import { me } from "@/server/auth";
import { store } from "@/server/store";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, db = (await store.read()), m = db.media.find((x) => x.id === id);
  if (!m) return new Response("No encontrada", { status: 404 });
  if (m.private) {
    const u = await me(), k = db.claims.find((c) => c.photos.some((p) => p.endsWith(id))), o = k && db.orders.find((x) => x.id === k.orderId);
    if (!u || !(u.id === m.owner || u.role === "admin" || (u.role === "comercio" && o?.merchantId === u.ref))) return new Response("No encontrada", { status: 404 });
  }
  return new Response(new Uint8Array(Buffer.from(await store.photo(id), "base64")), { headers: { "content-type": m.mime, "cache-control": m.private ? "private, no-store" : "public, max-age=31536000, immutable", ...(m.private ? {} : { "netlify-cdn-cache-control": "public, max-age=31536000, durable" }), "content-security-policy": "default-src 'none'" } });
}
