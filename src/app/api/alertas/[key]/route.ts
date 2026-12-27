import { tone } from "@/config/covers";
import { limited } from "@/server/auth";
import { store } from "@/server/store";

/** Fuente para OBS: nombre autorizado, producto y mensaje moderado. Nada más. */
export async function GET(req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params, db = (await store.read()), c = db.creators.find((x) => x.alert.key === key);
  if (!c) return Response.json({ error: "Enlace vencido." }, { status: 404 });
  if (await limited(`alert:${key}`, 90)) return Response.json({ error: "Esperá un momento." }, { status: 429 });
  const since = Number(new URL(req.url).searchParams.get("desde")) || Date.now();
  const { style, seconds, showMessage } = c.alert, color = tone(c.alert.color);
  return Response.json({
    now: Date.now(), config: { color, style, seconds, showMessage },
    items: db.alerts.filter((a) => a.handle === c.handle && a.at > since).slice(0, 5).map(({ id, fan, product, photo, message, at }) => ({ id, fan, product, photo, message, at })),
  }, { headers: { "cache-control": "no-store" } });
}
