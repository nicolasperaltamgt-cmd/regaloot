import "server-only";
import { applyPay, type Pay } from "@/domain/gifts";
import { findPays, getPay, refundPay } from "./pay";
import { store } from "./store";

/** El estado de un pago sale siempre de consultarle a Mercado Pago, nunca de lo que diga el navegador o un aviso. */
async function apply(p: Pay, merchantId?: string) {
  const { refund } = await store.mutate((db, c) => {
    // Un comercio solo puede informar pagos de sus propios regalos.
    const g = db.gifts.find((x) => x.id === p.ref);
    return g && g.merchantId === merchantId ? applyPay(db, c, p) : {};
  });
  if (refund) await giveBack(refund, merchantId);
}
/** Devuelve el total y vuelve a leer el pago para confirmar que Mercado Pago lo hizo. */
export async function giveBack(id: string, merchantId?: string) {
  await refundPay(id, merchantId);
  const p = await getPay(id, merchantId);
  if (p?.status === "refunded") await store.mutate((db, c) => applyPay(db, c, p));
}
export async function applyById(id: string, merchantId?: string) { const p = await getPay(id, merchantId); if (p?.ref.startsWith("rg-")) await apply(p, merchantId); }
export async function sync(ref: string, merchantId?: string) { for (const p of await findPays(ref, merchantId)) await apply(p, merchantId); }
/** Al abrir el seguimiento: si todavía no hay confirmación, pregunta. Si Mercado Pago no responde, se reintenta después. */
export async function refresh(token: string) {
  const g = (await store.read()).gifts.find((x) => x.token === token);
  if (!g || !["pendiente", "devolviendo"].includes(g.state)) return;
  try { await sync(g.id, g.merchantId); } catch (e) { console.error("consulta de pago", (e as Error).message); }
}
/** Para el equipo: revisa los cobros sin cerrar de los últimos días. */
export async function syncOpen() {
  const old = Date.now() - 4 * 864e5, l = (await store.read()).gifts.filter((g) => g.state === "devolviendo" || (g.state === "pendiente" && g.at > old)).slice(0, 40);
  for (const g of l) await sync(g.id, g.merchantId);
  return l.length;
}
