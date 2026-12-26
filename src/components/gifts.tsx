"use client";
import { useState } from "react";
import { Eye, EyeOff, ImagePlus, MapPin, X } from "lucide-react";
import { reasonsFor } from "@/domain/engine";
import { ars } from "@/domain/finance";
import { REASONS, type Reason } from "@/domain/types";
import type { CreatorOrder } from "@/domain/views";
import { claim, pickUp, revealCode, thank } from "@/server/actions";
import { Act, Empty, Modal, Photo, StatusTag, UploadBtn, useAct } from "./ui";

type O = CreatorOrder & { day: string };
const TABS: [string, string, (o: O) => boolean][] = [["retirar", "Para retirar", (o) => o.status === "disponible"], ["curso", "En camino", (o) => ["pagado", "preparando", "en_camino"].includes(o.status)], ["recibidos", "Recibidos", (o) => o.status === "retirado"], ["problemas", "Con problemas", (o) => ["incidencia", "devolucion", "reembolsado"].includes(o.status)]];
export function Gifts({ orders }: { orders: O[] }) {
  const [tab, setTab] = useState(orders.some(TABS[0][2]) ? "retirar" : "curso"), [max, setMax] = useState(12), [open, setOpen] = useState<{ k: "thanks" | "claim"; o: O } | null>(null);
  const list = orders.filter(TABS.find((t) => t[0] === tab)![2]);
  return (
    <>
      <div className="row-scroll mb-6" role="group" aria-label="Estado">{TABS.map(([k, t, f]) => <button key={k} className="chip" aria-pressed={tab === k} onClick={() => { setTab(k); setMax(12); }}>{t}<span className="opacity-65">{orders.filter(f).length}</span></button>)}</div>
      {!list.length && <Empty title={tab === "retirar" ? "No tenés nada para retirar" : "No hay regalos acá"}>Te avisamos apenas haya novedades.</Empty>}
      <ul className={`grid gap-4 ${tab === "recibidos" ? "md:grid-cols-2" : ""}`}>{list.slice(0, max).map((o) => (
        <li key={o.id} className="panel" data-testid={`regalo-${o.code}`}><div className="flex gap-4 sm:gap-6"><span className="relative size-24 shrink-0 overflow-hidden rounded-[20px] sm:size-32"><Photo p={o.photo} alt="" sizes="260px" /></span><div className="flex-1"><div className="flex flex-wrap items-start justify-between gap-2"><h2 className="font-sans text-lg font-bold tracking-normal">{o.product}</h2><StatusTag s={o.status} /></div><p className="text-muted">{[o.variant, ars(o.value), o.day].filter(Boolean).join(" / ")}</p><p className="mt-2">De <b>{o.from}</b>{o.message && !o.hidden && <>: «{o.message}»</>}</p>{o.hidden && <p className="text-[15px] text-warn">El mensaje está en revisión.</p>}</div></div>
          {o.status === "disponible" && <PickUp o={o} />}
          {o.thanks && <p className="mt-4 rounded-2xl bg-raised p-3.5"><span className="text-muted">Tu agradecimiento:</span> {o.thanks}</p>}
          {o.claim && <p className="mt-4 rounded-2xl bg-raised p-3.5">{REASONS[o.claim.reason]}. <span className="text-muted">{({ abierto: "El comercio lo está revisando.", aprobado: "Aprobado. El producto vuelve al comercio.", resuelto: "Resuelto.", rechazado: "El comercio no aprobó el reclamo." })[o.claim.status]}</span></p>}
          <div className="mt-4 flex flex-wrap gap-2.5">{o.status === "retirado" && <button className="btn btn-main btn-sm" onClick={() => setOpen({ k: "thanks", o })}>{o.thanks ? "Editar agradecimiento" : "Agradecer"}</button>}{reasonsFor(o.status).length > 0 && o.claim?.status !== "abierto" && <button className="btn btn-line btn-sm" onClick={() => setOpen({ k: "claim", o })}>{reasonsFor(o.status)[0] === "rechazo" ? "Rechazar regalo" : "Tengo un problema"}</button>}</div>
        </li>))}</ul>
      {list.length > max && <button className="btn btn-line mx-auto mt-6 flex" onClick={() => setMax(max + 12)}>Mostrar más</button>}
      <Modal open={!!open} close={() => setOpen(null)} title={open?.k === "thanks" ? `Agradecele a ${open.o.from}` : "¿Qué pasó con el regalo?"}>{open?.k === "thanks" ? <Thanks o={open.o} close={() => setOpen(null)} /> : open ? <Claim o={open.o} close={() => setOpen(null)} /> : null}</Modal>
    </>
  );
}
function PickUp({ o }: { o: O }) {
  const [code, set] = useState<string | null>(null), [act, busy] = useAct();
  return <div className="mt-5 rounded-[20px] bg-raised p-5"><div className="flex flex-wrap items-center gap-x-6 gap-y-4"><p className="flex flex-1 basis-52 items-center gap-3"><MapPin className="shrink-0 text-brand-ink" /><span><span className="block text-[15px] text-muted">Retirás en</span><b>{o.point}</b></span></p><div className="basis-52"><p className="text-[15px] text-muted">Código privado</p><p className="font-display text-3xl font-bold tabular-nums tracking-[.12em]" data-testid="codigo" aria-live="polite">{code ? `${code.slice(0, 3)} ${code.slice(3)}` : "••• •••"}</p></div></div><div className="mt-4 flex flex-wrap gap-2.5"><button className="btn btn-ink btn-sm" disabled={busy} onClick={() => (code ? set(null) : act(() => revealCode({ id: o.id }), undefined, set))}>{code ? <EyeOff size={18} /> : <Eye size={18} />}{code ? "Ocultar código" : "Mostrar código"}</button><Act run={() => pickUp({ id: o.id })} ok="Retiro simulado. ¡Que lo disfrutes!" className="btn btn-main btn-sm">Simular retiro</Act></div><p className="hint mt-3">Mostralo solo en el mostrador o el locker. Tapá la pantalla si estás en vivo.</p></div>;
}
function Thanks({ o, close }: { o: O; close: () => void }) {
  const [text, set] = useState(o.thanks ?? ""), [act, busy] = useAct();
  return <form onSubmit={(e) => { e.preventDefault(); act(() => thank({ id: o.id, text }), "Agradecimiento publicado.", close); }}><label htmlFor="gracias" className="label">Mensaje público</label><textarea id="gracias" autoFocus rows={4} maxLength={200} required minLength={2} className="field" value={text} onChange={(e) => set(e.target.value)} /><p className="hint mt-1.5">Se ve en tu perfil y en el seguimiento de quien te lo regaló.</p><button className="btn btn-main mt-5 w-full" disabled={busy}>Publicar</button></form>;
}
function Claim({ o, close }: { o: O; close: () => void }) {
  const rs = reasonsFor(o.status), [reason, setR] = useState<Reason>(rs[0]), [detail, setD] = useState(""), [want, setW] = useState<"cambio" | "reembolso">("cambio"), [photos, setP] = useState<string[]>([]), [act, busy] = useAct(), reject = rs[0] === "rechazo";
  return <form className="grid gap-5" onSubmit={(e) => { e.preventDefault(); act(() => claim({ id: o.id, reason, detail, want, photos }), reject ? "Rechazaste el regalo. El comprador recibe un reembolso simulado." : "Reclamo enviado al comercio.", close); }}>
    {!reject && <><fieldset><legend className="label">Motivo</legend><div className="flex flex-wrap gap-2">{rs.map((r) => <label key={r} className="chip"><input type="radio" className="sr-only" name="motivo" checked={reason === r} onChange={() => setR(r)} />{REASONS[r]}</label>)}</div></fieldset><fieldset><legend className="label">¿Cómo lo resolvemos?</legend><div className="flex flex-wrap gap-2">{([["cambio", "Cambiar el producto"], ["reembolso", "Reembolsar al comprador"]] as const).map(([k, t]) => <label key={k} className="chip"><input type="radio" className="sr-only" name="quiere" checked={want === k} onChange={() => setW(k)} />{t}</label>)}</div></fieldset></>}
    <div><label className="label" htmlFor="detalle">{reject ? "¿Por qué lo rechazás?" : "Contanos qué pasó"}</label><textarea id="detalle" required minLength={5} maxLength={500} rows={3} className="field" value={detail} onChange={(e) => setD(e.target.value)} /></div>
    {!reject && <div><p className="label">Fotos <span className="font-normal text-muted">(hasta 3)</span></p><div className="flex flex-wrap items-center gap-3">{photos.map((p) => <span key={p} className="relative size-20 overflow-hidden rounded-2xl"><Photo p={p} alt="Foto adjunta" sizes="80px" /><button type="button" aria-label="Quitar foto" className="absolute right-1 top-1 grid size-8 place-items-center rounded-full bg-black/80 text-white" onClick={() => setP(photos.filter((x) => x !== p))}><X size={16} /></button></span>)}{photos.length < 3 && <UploadBtn max={1200} priv done={(p) => setP((x) => [...x, p])}><ImagePlus size={19} />Adjuntar foto</UploadBtn>}</div><p className="hint mt-2">Borramos los datos de ubicación de la foto antes de subirla. No muestres tu casa.</p></div>}
    <button className="btn btn-main" disabled={busy}>{reject ? "Rechazar y reembolsar" : "Enviar reclamo"}</button></form>;
}
