import { randomBytes } from "node:crypto";
import { demoMode, guestId, ip, limited, me } from "@/server/auth";
import { store } from "@/server/store";

const MAX = 700_000;
const magic: [string, (b: Buffer) => boolean][] = [
  ["image/jpeg", (b) => b[0] === 0xff && b[1] === 0xd8], ["image/png", (b) => b.subarray(1, 4).toString() === "PNG"], ["image/webp", (b) => b.subarray(8, 12).toString() === "WEBP"],
];
/** El navegador recodifica la foto antes de subirla (eso borra la ubicación del EXIF); acá se controla tamaño y formato real. */
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return Response.json({ error: "Origen no permitido." }, { status: 403 });
  const u = await me(), addr = await ip();
  if (await limited(`media:${u?.id ?? addr}`, 15)) return Response.json({ error: "Demasiadas fotos juntas. Esperá un minuto." }, { status: 429 });
  const len = Number(req.headers.get("content-length") ?? 0);
  if (!len || len > MAX) return Response.json({ error: "La foto es muy pesada." }, { status: 413 });
  const buf = Buffer.from(await req.arrayBuffer());
  const mime = magic.find(([, t]) => t(buf))?.[0];
  if (!mime || buf.length > MAX) return Response.json({ error: "Usá una foto JPG, PNG o WebP." }, { status: 400 });
  const priv = new URL(req.url).searchParams.get("privada") === "1";
  if (priv && !u) return Response.json({ error: "Ingresá para adjuntar fotos." }, { status: 401 });
  const id = randomBytes(18).toString("base64url");
  const full = !demoMode && (await store.read()).media.filter((m) => !m.owner.startsWith("alta-")).length >= 280;
  if (full) return Response.json({ error: "Por ahora no podemos recibir más fotos. Elegí una de las listas." }, { status: 507 });
  await store.mutate((db) => { const now = Date.now(); if (!demoMode) db.media = db.media.filter((m) => !m.owner.startsWith("alta-") || now - (m.at ?? 0) < 864e5); /* altas que no se terminaron */ db.media.push({ id, at: now, owner: u?.id ?? guestId(addr), private: priv, mime, data: buf.toString("base64") }); if (db.media.length > 300) db.media.splice(demoMode ? 0 : db.media.findIndex((m) => m.owner.startsWith("alta-")), 1); });
  return Response.json({ src: `/api/media/${id}` });
}
