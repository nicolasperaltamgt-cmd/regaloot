import "server-only";
import { applyPay, type Pay } from "@/domain/gifts";
import { findPays, getPay, payOn, refundPay } from "./pay";
import { store } from "./store";

/** El estado de un pago sale siempre de consultarle a Mercado Pago, nunca de lo que diga el navegador o un aviso. */
async function apply(p: Pay) {
  const { refund } = await store.mutate((db, c) => applyPay(db, c, p));
  if (refund) await giveBack(refund);
}
/** Devuelve el total y vuelve a leer el pago para confirmar que Mercado Pago lo hizo. */
export async function giveBack(id: string) {
  await refundPay(id);
  const p = await getPay(id);
  if (p?.status === "refunded") await store.mutate((db, c) => applyPay(db, c, p));
}
export async function applyById(id: string) { const p = await getPay(id); if (p?.ref.startsWith("rg-")) await apply(p); }
export async function sync(ref: string) { for (const p of await findPays(ref)) await apply(p); }
/** Al abrir el seguimiento: si todavía no hay confirmación, pregunta. Si Mercado Pago no responde, se reintenta después. */
export async function refresh(token: string) {
  const g = (await store.read()).gifts.find((x) => x.token === token);
  if (!payOn || !g || !["pendiente", "devolviendo"].includes(g.state)) return;
  try { await sync(g.id); } catch (e) { console.error("consulta de pago", (e as Error).message); }
}
/** Para el equipo: revisa los cobros sin cerrar de los últimos días. */
export async function syncOpen() {
  const old = Date.now() - 4 * 864e5, l = (await store.read()).gifts.filter((g) => g.state === "devolviendo" || (g.state === "pendiente" && g.at > old)).slice(0, 40);
  for (const g of l) await sync(g.id);
  return l.length;
}
