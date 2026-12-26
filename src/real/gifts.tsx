import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, EyeOff, Gift, RotateCcw } from "lucide-react";
import { Reveal } from "@/components/admin";
import { Celebrate } from "@/components/celebrate";
import { Title } from "@/components/chrome";
import { Bought, CheckPays, PayForm, PickupForm, PriceForm, Received, Refund, Regret, Ship, Waiting } from "@/components/gift";
import { CopyBtn, Empty } from "@/components/ui";
import { ars } from "@/domain/finance";
import { creatorGifts, fanGift, GIFT, GIFT_FLOW, margin, missing, offer } from "@/domain/gifts";
import type { GiftState } from "@/domain/types";
import { day } from "@/domain/views";
import { creatorData } from "@/server/creator";
import { refresh } from "@/server/gifts";
import { payMode, siteUrl } from "@/server/pay";
import { store } from "@/server/store";

const time = () => Date.now();
export async function RealCheckout({ handle, id }: { handle: string; id: string }) {
  const db = await store.read(), a = db.asks.find((x) => x.id === id && x.handle === handle && x.status === "quiere" && !x.hidden), c = db.creators.find((x) => x.handle === handle && !x.suspended), mode = await payMode(), price = a && offer(db, a, time(), mode);
  if (mode === "off" || !a || !c) notFound();
  return <div className="wrap grid max-w-[1080px] gap-9 pb-24 pt-10 lg:grid-cols-[.8fr_1.2fr]"><div><h1 className="h2">Un regalo para {c.name}</h1><div className="mt-6 flex items-center gap-4"><span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-info-bg text-brand-ink"><Gift size={30} /></span><b className="break-words text-xl">{a.item}</b></div>{price && <p className="mt-6 font-display text-4xl font-bold" data-testid="precio">{ars(price)}</p>}<p className="mt-1 text-muted">Precio final, con envío.</p><p className="mt-6 text-muted">{a.productId ? `Lo vende y lo envía ${db.merchants.find((m) => m.id === db.products.find((p) => p.id === a.productId)?.merchantId)?.name}. ` : `Regaloot compra el producto y se lo manda a ${c.name}. `}Vos seguís el estado desde un enlace.</p>{mode === "test" && <p className="mt-4 rounded-2xl bg-warn-bg p-4 font-medium text-warn">Beta privada: solo cuentas de prueba, no se mueve dinero real.</p>}<p className="mt-4 flex gap-3 text-[15px] text-muted"><EyeOff size={20} className="shrink-0" />No vas a ver su dirección ni dónde lo retira.</p></div>
    {price ? <PayForm g={{ id: a.id, handle: c.handle, to: c.name, item: a.item, price }} /> : <Empty title="Ahora no se puede regalar"><p>Puede que otra persona lo esté pagando o que falte actualizar el precio.</p><Link href={`/${c.handle}`} className="btn btn-main mt-5">Ver su lista</Link></Empty>}</div>;
}

const SAY: Record<GiftState, string> = { pendiente: "Todavía no tenemos la confirmación de Mercado Pago. Si pagaste, esperá unos segundos. Si no terminaste, no se cobró nada.", pagado: "Recibimos el pago. Ahora compramos el producto.", comprado: "Ya lo compramos. Falta despacharlo.", enviado: "Ya salió. Te avisamos acá cuando lo reciba.", recibido: "¡Ya lo tiene en sus manos!", devolviendo: "Estamos devolviendo el total por Mercado Pago.", reembolsado: "Te devolvimos el total por Mercado Pago. Puede tardar unos días en verse, según tu tarjeta." };
export async function RealGift({ token }: { token: string }) {
  await refresh(token);
  const g = fanGift(await store.read(), token);
  if (!g) notFound();
  const at = (GIFT_FLOW as readonly string[]).indexOf(g.state), say = g.seller && g.state === "pagado" ? `Recibimos el pago. ${g.seller} prepara el envío.` : g.seller && g.state === "comprado" ? `${g.seller} lo está preparando.` : SAY[g.state];
  return <div className="wrap max-w-[1080px] pb-24 pt-8">{g.state === "pagado" && <Celebrate name={g.to} accent="#53FC18" />}{g.test && <p className="mb-5 rounded-2xl bg-warn-bg p-4 font-medium text-warn">Es un pago de prueba: no se movió dinero.</p>}
    <div className="grid gap-9 lg:grid-cols-[1.15fr_1fr]"><div><p className="text-muted">Regalo {g.code}</p><h1 className="h2 mt-1" data-testid="estado">{GIFT[g.state]}</h1><p className="mt-3 text-lg text-muted">{say}</p>
      {g.state === "pendiente" && <Waiting />}
      {at >= 0 && <ol className="mt-8 grid gap-4">{GIFT_FLOW.map((s, i) => <li key={s} className={`flex items-center gap-4 ${i <= at ? "" : "text-muted"}`} aria-current={i === at ? "step" : undefined}><span className={`grid size-10 shrink-0 place-items-center rounded-full ${i <= at ? "bg-brand text-onbrand" : "bg-surface"}`}>{i <= at ? <Check size={20} /> : <span className="size-2 rounded-full bg-current" />}</span><span className={i === at ? "font-bold" : ""}>{GIFT[s]} <span className="ml-2 text-sm font-normal text-muted">{g.events.findLast((e) => e.s === s)?.day}</span></span></li>)}</ol>}
      {g.thanks && <p className="mt-8 rounded-2xl bg-info-bg p-5 text-lg"><b className="block">{g.to} te agradeció</b>{g.thanks}</p>}{g.asked && !["devolviendo", "reembolsado"].includes(g.state) && <p className="mt-8 rounded-2xl bg-warn-bg p-4 text-warn">Recibimos tu pedido de devolución y lo estamos revisando.</p>}</div>
      <aside className="panel self-start"><b className="block break-words text-xl">{g.item}</b><p className="mt-1 text-muted">Para {g.to}</p>{g.message && <p className="mt-4 border-t pt-4">«{g.message}»</p>}<p className="mt-2 text-sm text-muted">{g.name ? `Va con el nombre ${g.name}.` : "Va como anónimo."}</p><p className="mt-4 flex justify-between border-t pt-4 text-lg"><span>Total</span><b>{ars(g.price)}</b></p>
        <div className="mt-6 grid gap-3"><CopyBtn text={`${siteUrl()}/regalo/${g.token}`} className="btn btn-main">Copiar enlace de seguimiento</CopyBtn><p className="hint">Guardalo: es la única forma de volver a esta página.</p>{g.state === "pagado" && <Regret token={g.token} now />}{["comprado", "enviado", "recibido"].includes(g.state) && !g.asked && <Regret token={g.token} now={false} />}{g.state === "pendiente" && g.handle && <Link href={`/${g.handle}`} className="btn btn-line btn-sm">Volver a su lista</Link>}</div></aside></div></div>;
}

export async function RealReceived() {
  const { db, c } = await creatorData();
  return <><Title sub="Lo que tu comunidad ya pagó para vos.">Tus regalos</Title>{!c.pickup && <Link href="/panel/punto" className="mb-5 block rounded-[22px] bg-brand p-5 text-lg font-semibold text-onbrand">Elegí en qué sucursal retirar para poder recibir regalos</Link>}<Received list={creatorGifts(db, c.handle)} /></>;
}
export async function RealPickup() {
  const { c } = await creatorData();
  return <><Title sub="Lo ve solo el equipo que manda el paquete, y queda registrado cada vez. Tus fans nunca lo ven.">Dónde retirás</Title><PickupForm init={c.pickup ?? null} /></>;
}

export async function RealAdminGifts() {
  const mode = await payMode(), payOn = mode !== "off", db = await store.read(), now = time(), name = (h: string) => db.creators.find((c) => c.handle === h)?.name ?? h, live = db.gifts.filter((g) => g.state !== "pendiente"), todo = live.filter((g) => g.asked || ["pagado", "comprado", "enviado", "devolviendo"].includes(g.state)), done = live.filter((g) => !todo.includes(g)).slice(0, 50);
  const wanted = db.asks.filter((a) => a.status === "quiere" && !a.hidden && !a.productId && db.creators.some((c) => c.handle === a.handle)).sort((a, b) => b.fans.length - a.fans.length).slice(0, 150);
  return <><Title sub="Poné precio, comprá lo que se pagó y marcá cada paso." side={payOn ? <CheckPays /> : undefined}>Regalos y precios</Title>
    {!payOn && <p className="mb-6 rounded-2xl bg-warn-bg p-4 text-warn">El cobro está apagado por la etapa de lanzamiento. Mirá los requisitos en «Lanzamiento». Podés ir poniendo precios para las pruebas.</p>}
    <h2 className="h3 mb-4">Regalos pagados</h2>{todo.length ? <ul className="mb-10 grid gap-4">{todo.map((g) => <li key={g.id} className="panel"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><b className="block break-words text-lg">{g.item}</b><p className="text-muted">{g.code}, para {name(g.handle)}, {day(g.at)}</p><p className="mt-1">{g.merchantId ? `Vende ${g.seller}. Total ${ars(g.price)}, comisión ${ars(g.fee ?? 0)}.` : `Cobraste ${ars(g.price)}. Costo previsto: ${ars(g.cost)}. ${margin(g.price, g.cost) < 0 ? "Pierde" : "Quedan"} unos ${ars(Math.abs(margin(g.price, g.cost)))}.`}</p></div><span className="tag bg-info-bg text-brand-ink">{GIFT[g.state]}</span></div>{g.test && <p className="mt-2 font-medium text-warn">Pago de prueba: no lo compres.</p>}{!!g.asked && <p className="mt-2 flex gap-2 font-medium text-bad"><RotateCcw size={20} />El fan pidió la devolución.</p>}
      <div className="mt-4 flex flex-wrap gap-3">{!g.merchantId && g.state === "pagado" && <Bought id={g.id} item={g.item} />}{!g.merchantId && g.state === "comprado" && <><Reveal handle={g.handle} name={name(g.handle)} /><Ship id={g.id} item={g.item} /></>}<Refund id={g.id} item={g.item} price={g.price} again={g.state === "devolviendo"} /></div></li>)}</ul> : <p className="mb-10 text-muted">No hay regalos para comprar o mandar.</p>}
    <h2 className="h3 mb-1">Productos para poner precio</h2><p className="mb-4 text-muted">Son los que cada streamer aceptó. El precio dura 7 días, para que no quede viejo.</p>{wanted.length ? <ul className="mb-10 divide-y border-y">{wanted.map((a) => { const m = missing(db, a, now); return <li key={a.id} className="flex flex-wrap items-center gap-4 py-4"><span className="min-w-0 flex-1 basis-52"><b className="block break-words">{a.item}</b><span className="text-sm text-muted">Para {name(a.handle)}{a.price ? `, ${ars(a.price)}` : ""}</span><span className={`block text-sm ${m ? "text-warn" : "text-brand-ink"}`}>{m || (payOn ? "Se puede regalar" : "Listo para cuando prendas el cobro")}</span></span><PriceForm a={{ id: a.id, item: a.item, cost: a.cost, price: a.price }} /></li>; })}</ul> : <p className="mb-10 text-muted">Aparecen cuando un streamer acepta un pedido.</p>}
    {done.length > 0 && <><h2 className="h3 mb-3">Terminados</h2><ul className="divide-y border-y">{done.map((g) => <li key={g.id} className="flex justify-between gap-4 py-3"><span className="min-w-0"><b className="break-words">{g.item}</b><span className="block text-sm text-muted">{g.code}, para {name(g.handle)}, {ars(g.price)}</span></span><span>{GIFT[g.state]}</span></li>)}</ul></>}</>;
}
