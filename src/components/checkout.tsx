"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowLeft, EyeOff, LoaderCircle, Lock, Smile, VenetianMask } from "lucide-react";
import { ars } from "@/domain/finance";
import { moderate } from "@/domain/moderation";
import type { Costs } from "@/domain/types";
import type { PublicCreator } from "@/domain/views";
import { buy } from "@/server/actions";
import { on } from "./cards";
import { CostList } from "./costs";
import { Avatar, Photo } from "./ui";

const IDEAS = ["¡Gracias por la compañía!", "Te lo merecés.", "Para el próximo directo."];
export function Checkout({ creator: c, product: p, costs, brandName, blocked, note }: { creator: PublicCreator; product: { id: string; name: string; photo: string; desc: string; variants: string[]; merchant: string }; costs: Costs; brandName: string | null; blocked: string | null; note: string }) {
  const router = useRouter(), [busy, start] = useTransition();
  const [variant, setV] = useState(p.variants[0] ?? ""), [message, setM] = useState(""), [name, setN] = useState(""), [email, setE] = useState(""), [showName, setS] = useState(true), [method, setMe] = useState("mercadopago"), [err, setErr] = useState("");
  const flag = moderate(message);
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    start(async () => {
      try {
        await new Promise((r) => setTimeout(r, 700));
        const r = await buy({ handle: c.handle, productId: p.id, variant, message, name: showName ? name : "", email, showName, method });
        if (r.ok) router.push(`/pedido/${r.data}?nuevo=1`); else setErr(r.error);
      } catch { setErr("No hay conexión con el servidor. No se creó ningún pedido."); }
    });
  };
  return (
    <div className="wrap max-w-[1120px] pb-24 pt-4">
      <Link href={`/${c.handle}`} className="mb-5 inline-flex min-h-11 items-center gap-2 font-medium text-muted hover:text-ink"><ArrowLeft size={19} />Volver a la lista de {c.name}</Link>
      <div className="grid gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start"><div className="relative aspect-[5/4] overflow-hidden rounded-[30px] bg-surface lg:aspect-square"><Photo p={p.photo} alt={p.name} sizes="(max-width: 1024px) 95vw, 530px" priority /><span className="absolute bottom-4 left-4 flex items-center gap-3 rounded-full bg-[#0b0b10] py-1.5 pl-1.5 pr-5 font-semibold text-white"><Avatar p={c.avatar} name={c.name} size={40} />Para {c.name}</span></div>
          <h1 className="h2 mt-6">{p.name}</h1><p className="mt-1.5 text-muted">Vendido por {p.merchant}</p><p className="mt-4">{p.desc}</p>{note && <p className="mt-4 rounded-2xl bg-surface p-4">«{note}» <span className="text-muted">{c.name}</span></p>}</div>
        {blocked ? <div className="panel self-start"><h2 className="h3">{blocked}</h2><p className="mt-2 text-muted">Mirá qué otras cosas hay en su lista.</p><Link href={`/${c.handle}`} className="btn btn-main mt-5">Ver la lista</Link></div> :
        <form onSubmit={submit} className="grid gap-8">
          {p.variants.length > 1 && <fieldset><legend className="label">Elegí una variante</legend><div className="flex flex-wrap gap-2">{p.variants.map((v) => <label key={v} className="chip"><input type="radio" name="variante" className="sr-only" checked={variant === v} onChange={() => setV(v)} />{v}</label>)}</div></fieldset>}
          <div><label className="label" htmlFor="mensaje">Mensaje para {c.name} <span className="font-normal text-muted">(opcional)</span></label><textarea id="mensaje" rows={3} maxLength={200} className="field" value={message} onChange={(e) => setM(e.target.value)} placeholder="Escribile algo que pueda leer en vivo" aria-describedby="mensaje-ayuda" /><p id="mensaje-ayuda" className={`mt-1.5 flex justify-between gap-4 text-sm ${flag ? "text-warn" : "text-muted"}`}><span>{flag ? `${flag}. Lo vamos a revisar antes de mostrarlo.` : ""}</span><span>{message.length}/200</span></p>{!message && <div className="mt-1 flex flex-wrap gap-2">{IDEAS.map((i) => <button type="button" key={i} className="chip" onClick={() => setM(i)}>{i}</button>)}</div>}</div>
          <fieldset><legend className="label">¿Cómo querés aparecer?</legend><div className="grid gap-2 sm:grid-cols-2">{([[true, Smile, "Con mi nombre", "Sale en la alerta en vivo."], [false, VenetianMask, "Anónimo", "No te pedimos el nombre."]] as const).map(([v, I, t, d]) => <label key={t} className="flex cursor-pointer items-center gap-3.5 rounded-2xl border-[1.5px] p-4 has-checked:border-brand-ink has-checked:bg-info-bg has-focus-visible:outline-3 has-focus-visible:outline-brand-ink"><input type="radio" name="aparecer" className="sr-only" checked={showName === v} onChange={() => setS(v)} /><I className="shrink-0 text-brand-ink" size={26} /><span><b className="block">{t}</b><span className="text-sm text-muted">{d}</span></span></label>)}</div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">{showName && <div><label className="label" htmlFor="nombre">Tu nombre o apodo</label><input id="nombre" required maxLength={40} autoComplete="nickname" className="field" value={name} onChange={(e) => setN(e.target.value)} /></div>}<div className={showName ? "" : "sm:col-span-2"}><label className="label" htmlFor="email">Tu email</label><input id="email" type="email" required autoComplete="email" className="field" value={email} onChange={(e) => setE(e.target.value)} aria-describedby="email-ayuda" /></div></div><p id="email-ayuda" className="hint mt-2">{showName ? "" : `${c.name} va a ver «Anónimo», también en las alertas en vivo. `}El email es solo para tu pedido: nunca se muestra.</p></fieldset>
          <fieldset><legend className="label">Pago de demostración</legend><div className="grid gap-2">{[["mercadopago", "Mercado Pago (simulado)", "No se abre Mercado Pago ni se cobra nada."], ["rechazar", "Simular un pago rechazado", "Para ver qué pasa cuando falla."]].map(([k, t, d]) => <label key={k} className="flex items-center gap-4 rounded-2xl border-[1.5px] p-4 has-checked:border-brand-ink has-checked:bg-info-bg has-focus-visible:outline-3 has-focus-visible:outline-brand-ink"><input type="radio" name="pago" className="size-5 accent-brand" checked={method === k} onChange={() => setMe(k)} /><span><b className="block">{t}</b><span className="text-sm text-muted">{d}</span></span></label>)}</div></fieldset>
          <div className="panel"><CostList c={costs} brand={brandName} />{brandName && <p className="hint mt-3">Campaña patrocinada: {brandName} paga una parte del regalo.</p>}
            {err && <p role="alert" className="mt-4 rounded-2xl bg-bad-bg p-4 font-medium text-bad">{err}</p>}
            <button className="btn mt-5 min-h-14 w-full text-lg hover:brightness-110" style={{ background: c.accent, color: on(c.accent) }} disabled={busy}>{busy ? <><LoaderCircle className="animate-spin" />Confirmando…</> : <><Lock size={19} />Regalar por {ars(costs.total)}</>}</button>
            <p className="mt-4 flex gap-2.5 text-sm text-muted"><EyeOff size={18} className="mt-0.5 shrink-0" />Vas a ver el estado del regalo, pero nunca dónde se retira.</p></div>
        </form>}
      </div>
    </div>
  );
}
