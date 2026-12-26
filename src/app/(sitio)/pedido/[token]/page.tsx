import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, Check, EyeOff, RotateCcw } from "lucide-react";
import { Celebrate } from "@/components/celebrate";
import { CancelBtn } from "@/components/cancel";
import { CostList } from "@/components/costs";
import { Avatar, Photo } from "@/components/ui";
import { Mascot } from "@/components/mascot";
import { OrderLink } from "@/components/order-link";
import { canCancel } from "@/domain/engine";
import { FLOW, REASONS, type Status } from "@/domain/types";
import { fanOrder, LABEL } from "@/domain/views";
import { store } from "@/server/store";
export const metadata: Metadata = { title: "Seguimiento de tu regalo", robots: { index: false, follow: false }, referrer: "no-referrer" };
const SAY: Record<Status, string> = {
  iniciado: "Estamos esperando el pago.", pagado: "El comercio ya recibió tu pedido.", preparando: "El comercio está armando el paquete.", en_camino: "Tu regalo ya salió del comercio.",
  disponible: "Ya llegó. Falta que lo retire.", retirado: "¡Tu regalo ya está en sus manos!", incidencia: "Hubo un problema con el producto y lo estamos revisando.", devolucion: "El producto está volviendo al comercio.", reembolsado: "Te devolvimos el total. En esta demo, el reembolso es simulado.",
};
export default async function P({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ nuevo?: string }> }) {
  const o = fanOrder((await store.read()), (await params).token);
  if (!o) notFound();
  const isNew = (await searchParams).nuevo === "1", off = !(FLOW as readonly string[]).includes(o.status);
  const steps = off ? o.events : FLOW.map((s) => ({ s: s as Status, day: o.events.findLast((e) => e.s === s)?.day ?? "" }));
  const at = off ? steps.length - 1 : FLOW.indexOf(o.status as never);
  return (
    <div className="wrap max-w-[1120px] pb-24 pt-6">
      {isNew && <Celebrate name={o.creator.name} accent={o.creator.accent} />}
      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div><div className="flex items-center justify-between gap-4"><div><p className="text-muted">Pedido {o.code}</p><h1 className="h2 mt-1" data-testid="estado">{LABEL[o.status]}</h1><p className="mt-3 text-lg text-muted">{SAY[o.status]}</p></div>{!isNew && !o.claim && <Mascot size={150} className="max-sm:!h-[108px] max-sm:!w-auto" />}</div>
          <ol className="mt-9">{steps.map((e, i) => { const done = i <= at, now = i === at, bad = ["incidencia", "devolucion"].includes(e.s); return (
            <li key={i} className="relative flex gap-5 pb-8 last:pb-0" aria-current={now ? "step" : undefined}>{i < steps.length - 1 && <span className={`absolute left-[19px] top-10 h-[calc(100%-40px)] w-0.5 ${i < at ? "bg-brand" : "bg-line"}`} />}<span className={`grid size-10 shrink-0 place-items-center rounded-full ${bad ? "bg-bad-bg text-bad" : done ? "bg-brand text-onbrand" : "bg-surface text-muted"}`}>{bad ? <AlertTriangle size={19} /> : e.s === "reembolsado" ? <RotateCcw size={19} /> : done ? <Check size={20} /> : <span className="size-2 rounded-full bg-current" />}</span><span className={`pt-2 ${done ? "" : "text-muted"} ${now ? "font-bold" : ""}`}>{LABEL[e.s]}{done && e.day && <span className="ml-3 text-sm font-normal text-muted">{e.day}</span>}</span></li>); })}</ol>
          {o.claim && <p className="mt-8 rounded-2xl bg-surface p-4"><b>{REASONS[o.claim.reason]}.</b> {o.claim.status === "abierto" ? "En revisión." : o.claim.status === "aprobado" ? `Aprobado: se hace el ${o.claim.want}.` : o.claim.status === "resuelto" ? "Resuelto." : "El reclamo no fue aprobado."}</p>}
          {o.thanks && <div className="mt-8 flex gap-4 rounded-[22px] bg-info-bg p-5"><Avatar p={o.creator.avatar} name={o.creator.name} size={52} /><div><b>{o.creator.name} te agradeció</b><p className="mt-1 text-lg">{o.thanks}</p></div></div>}
          <p className="mt-8 flex gap-3 text-[15px] text-muted"><EyeOff size={20} className="shrink-0" />Por seguridad no mostramos mapa, sucursal ni códigos de retiro.</p>
        </div>
        <aside className="panel self-start"><div className="flex gap-4"><span className="relative size-24 shrink-0 overflow-hidden rounded-2xl"><Photo p={o.product.photo} alt="" sizes="200px" /></span><div><p className="font-semibold leading-snug">{o.product.name}</p>{o.variant && <p className="text-muted">{o.variant}</p>}<Link href={`/${o.creator.handle}`} className="mt-1 inline-block text-brand-ink underline">Para {o.creator.name}</Link></div></div>
          {o.message && <p className="mt-5 border-t pt-5">«{o.message}»{o.inReview && <span className="mt-1 block text-sm text-warn">El mensaje está en revisión.</span>}</p>}<p className="mt-2 text-sm text-muted">{o.showName ? "Va con tu nombre." : "Va como anónimo."}</p>
          <div className="mt-5 border-t pt-5"><CostList c={o.costs} /></div><div className="mt-6 grid gap-3"><OrderLink token={o.token} />{canCancel(o) && <CancelBtn token={o.token} />}<Link href="/ayuda" className="btn btn-sm text-muted">Necesito ayuda</Link></div></aside>
      </div>
    </div>
  );
}
