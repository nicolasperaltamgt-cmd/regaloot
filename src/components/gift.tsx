"use client";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Check, ExternalLink, Gift, LoaderCircle, Lock, MapPin, RefreshCw, RotateCcw, Truck } from "lucide-react";
import { ars } from "@/domain/finance";
import { FEE, GIFT, margin, type CreatorGift } from "@/domain/gifts";
import { cancelGift, checkPays, gotGift, payGift, refundGift, savePickup, setGiftPrice, stepGift } from "@/server/actions";
import { Act, Empty, Modal, useAct } from "./ui";

/** Datos del regalo. El pago se hace en la página de Mercado Pago. */
export function PayForm({ g }: { g: { id: string; handle: string; to: string; item: string; price: number } }) {
  const id = useId(), [anon, setAnon] = useState(false), [name, setName] = useState(""), [message, setMsg] = useState(""), [terms, setT] = useState(false), [err, setErr] = useState(""), [busy, setB] = useState(false);
  const pay = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setB(true);
    try { const r = await payGift({ id: g.id, handle: g.handle, price: g.price, name: anon ? "" : name, message, terms }); if (r.ok) { window.location.assign(r.data); return; } setErr(r.error); } catch { setErr("No hay conexión con el servidor. No se cobró nada."); }
    setB(false);
  };
  return <form onSubmit={pay} className="panel grid gap-6 border sm:p-8">
    <div><label className="label" htmlFor={`${id}n`}>Tu nombre o apodo</label><input id={`${id}n`} className="field disabled:opacity-60" required={!anon} disabled={anon} maxLength={40} autoComplete="nickname" value={anon ? "Anónimo" : name} onChange={(e) => setName(e.target.value)} /><label className="mt-3 flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-brand" checked={anon} onChange={(e) => setAnon(e.target.checked)} />Regalar como anónimo</label></div>
    <div><label className="label" htmlFor={`${id}m`}>Mensaje para {g.to} (opcional)</label><textarea id={`${id}m`} className="field" rows={3} maxLength={200} value={message} onChange={(e) => setMsg(e.target.value)} /></div>
    <label className="flex gap-3"><input type="checkbox" required className="mt-1 size-5 shrink-0 accent-brand" checked={terms} onChange={(e) => setT(e.target.checked)} /><span>Soy mayor de 18 y acepto los <a href="/legales" target="_blank" className="text-brand-ink underline">términos</a>. Si me arrepiento, puedo pedir la devolución.</span></label>
    {err && <p role="alert" className="rounded-2xl bg-bad-bg p-4 font-medium text-bad">{err}</p>}
    <button className="btn btn-main min-h-14 text-lg" disabled={busy}>{busy ? <LoaderCircle size={20} className="animate-spin" /> : <Lock size={20} />}Pagar {ars(g.price)}</button>
    <p className="hint -mt-2">Vas a la página de Mercado Pago y tenés 30 minutos para completar el pago. Regaloot no ve ni guarda los datos de tu tarjeta.</p></form>;
}
/** Mientras Mercado Pago confirma, vuelve a consultar sola unas veces. */
export function Waiting() {
  const router = useRouter(), [n, set] = useState(0);
  useEffect(() => { if (n >= 10) return; const t = setTimeout(() => { router.refresh(); set(n + 1); }, 4000); return () => clearTimeout(t); }, [n, router]);
  return <button className="btn btn-line btn-sm mt-5" onClick={() => router.refresh()}><RefreshCw size={18} />Revisar de nuevo</button>;
}
export const Regret = ({ token, now }: { token: string; now: boolean }) => <Act className="btn btn-line btn-sm w-full" run={() => cancelGift({ token })} ok={now ? "Cancelado. El dinero vuelve por Mercado Pago." : "Recibimos tu pedido de devolución."} confirm={now ? "Cancelamos el regalo y te devolvemos el total por Mercado Pago." : "El regalo ya se compró. El equipo revisa tu pedido y responde en esta misma página."}><RotateCcw size={18} />{now ? "Me arrepentí: devolver el dinero" : "Pedir la devolución"}</Act>;

/* ——— Streamer ——— */
export function PickupForm({ init }: { init: { who: string; branch: string } | null }) {
  const [who, setW] = useState(init?.who ?? ""), [branch, setB] = useState(init?.branch ?? ""), [notHome, setN] = useState(false), [act, busy] = useAct();
  return <form className="panel grid max-w-2xl gap-6" onSubmit={(e) => { e.preventDefault(); act(() => savePickup({ who, branch, notHome }), "Guardamos tu sucursal."); }}>
    <div><label className="label" htmlFor="pb">Sucursal de correo donde vas a retirar</label><input id="pb" required minLength={8} maxLength={120} className="field" placeholder="Empresa, sucursal y ciudad" value={branch} onChange={(e) => setB(e.target.value)} /><p className="hint mt-1.5">Por ejemplo, una sucursal de Correo Argentino o Andreani. Elegí una que te quede cómoda, no la más cercana a tu casa.</p></div>
    <div><label className="label" htmlFor="pw">Quién retira</label><input id="pw" required minLength={3} maxLength={60} autoComplete="name" className="field" value={who} onChange={(e) => setW(e.target.value)} /><p className="hint mt-1.5">Nombre y apellido como figuran en el DNI: el correo lo pide para entregar el paquete.</p></div>
    <label className="flex gap-3"><input type="checkbox" required className="mt-1 size-5 shrink-0 accent-brand" checked={notHome} onChange={(e) => setN(e.target.checked)} /><span>Es una sucursal. No puse la dirección de mi casa.</span></label>
    <button className="btn btn-main justify-self-start" disabled={busy}><MapPin size={19} />Guardar</button></form>;
}
export function Received({ list }: { list: CreatorGift[] }) {
  if (!list.length) return <Empty title="Todavía no te regalaron nada">Compartí tu enlace. Cuando alguien pague un regalo, aparece acá.</Empty>;
  return <ul className="grid gap-4">{list.map((g) => <li key={g.id} className="panel"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h2 className="h3 break-words">{g.item}</h2><p className="mt-1 text-muted">De {g.from}</p></div><span className="tag bg-info-bg text-brand-ink">{GIFT[g.state]}</span></div>{g.message && <p className="mt-3 text-lg">«{g.message}»</p>}{g.state === "enviado" && <><p className="mt-4 flex gap-2"><Truck size={20} className="shrink-0" />{g.track ? `Seguimiento del correo: ${g.track}` : "Va camino a tu sucursal."}</p><Got id={g.id} item={g.item} /></>}{g.thanks && <p className="mt-3 text-muted">Agradeciste: «{g.thanks}»</p>}</li>)}</ul>;
}
function Got({ id, item }: { id: string; item: string }) {
  const [open, set] = useState(false), [thanks, setT] = useState(""), [act, busy] = useAct();
  return <><button className="btn btn-main btn-sm mt-4" onClick={() => set(true)}><Check size={18} />Ya lo recibí</button><Modal open={open} close={() => set(false)} title="¡Qué bueno!"><form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); act(() => gotGift({ id, thanks }), "¡Listo! Le avisamos a quien te lo regaló.", () => set(false)); }}><p className="text-muted">{item}</p><div><label className="label" htmlFor="gr">Agradecimiento (opcional)</label><textarea id="gr" rows={3} maxLength={200} className="field" value={thanks} onChange={(e) => setT(e.target.value)} /></div><button className="btn btn-main" disabled={busy}>Confirmar que lo recibí</button></form></Modal></>;
}

/* ——— Equipo ——— */
export function PriceForm({ a }: { a: { id: string; item: string; cost?: number; price?: number } }) {
  const [open, set] = useState(false), [cost, setC] = useState(a.cost ? String(a.cost) : ""), [price, setP] = useState(a.price ? String(a.price) : ""), [loss, setL] = useState(false), [act, busy] = useAct(), m = margin(+price, +cost), both = +cost > 0 && +price > 0, min = Math.ceil(+cost / (1 - FEE) / 100) * 100;
  return <><button className="btn btn-main btn-sm" aria-label={`Poner precio a ${a.item}`} onClick={() => set(true)}>{a.price ? "Cambiar precio" : "Poner precio"}</button><Modal open={open} close={() => set(false)} title={a.item}><form className="grid gap-5" onSubmit={(e) => { e.preventDefault(); act(() => setGiftPrice({ id: a.id, cost: +cost, price: +price, loss }), "Precio publicado por 7 días.", () => set(false)); }}>
    <a className="inline-flex min-h-11 items-center gap-2 text-brand-ink underline" target="_blank" rel="noopener noreferrer" href={`https://listado.mercadolibre.com.ar/${encodeURIComponent(a.item.replace(/\s+/g, "-"))}`}><ExternalLink size={18} />Buscar cuánto sale</a>
    <div><label className="label" htmlFor="gc">Lo que te cuesta a vos, con envío</label><input id="gc" type="number" inputMode="numeric" min={1} required className="field" value={cost} onChange={(e) => setC(e.target.value)} /></div>
    <div><label className="label" htmlFor="gp">Precio final para el fan</label><input id="gp" type="number" inputMode="numeric" min={1000} required className="field" value={price} onChange={(e) => setP(e.target.value)} />{+cost > 0 && <p className="hint mt-1.5">Para no perder, desde {ars(min)}.</p>}</div>
    {both && <p className={`rounded-2xl p-4 font-medium ${m < 0 ? "bg-bad-bg text-bad" : "bg-info-bg text-brand-ink"}`} aria-live="polite">{m < 0 ? "Perdés" : "Te quedan"} unos {ars(Math.abs(m))}, calculando 10 % de comisión de Mercado Pago. No incluye impuestos.</p>}
    {both && m < 0 && <label className="flex gap-3"><input type="checkbox" className="mt-1 size-5 shrink-0 accent-brand" checked={loss} onChange={(e) => setL(e.target.checked)} /><span>Autorizo venderlo con pérdida.</span></label>}
    <button className="btn btn-main" disabled={busy}>Publicar precio</button></form></Modal></>;
}
export function Ship({ id, item }: { id: string; item: string }) {
  const [open, set] = useState(false), [track, setT] = useState(""), [act, busy] = useAct();
  return <><button className="btn btn-main btn-sm" aria-label={`Marcar enviado: ${item}`} onClick={() => set(true)}><Truck size={18} />Ya lo mandé</button><Modal open={open} close={() => set(false)} title="Mandaste el regalo"><form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); act(() => stepGift({ id, to: "enviado", track }), "Le avisamos al streamer.", () => set(false)); }}><div><label className="label" htmlFor="gt">Número de seguimiento (opcional)</label><input id="gt" maxLength={60} className="field" value={track} onChange={(e) => setT(e.target.value)} /><p className="hint mt-1.5">Lo ve solo el streamer. El fan no lo ve, porque muestra la sucursal.</p></div><button className="btn btn-main" disabled={busy}>Confirmar envío</button></form></Modal></>;
}
export const Bought = ({ id, item }: { id: string; item: string }) => <Act run={() => stepGift({ id, to: "comprado", track: "" })} ok="Marcado como comprado." label={`Marcar comprado: ${item}`} confirm="Marcalo cuando ya hayas comprado el producto."><Gift size={18} />Ya lo compré</Act>;
export const Refund = ({ id, item, price, again }: { id: string; item: string; price: number; again: boolean }) => <Act className="btn btn-line btn-sm" run={() => refundGift({ id })} ok="Devolución pedida a Mercado Pago." label={`Devolver el dinero: ${item}`} confirm={`Se devuelven ${ars(price)} a quien pagó. No se puede deshacer.`}><RotateCcw size={18} />{again ? "Reintentar devolución" : "Devolver el dinero"}</Act>;
export const CheckPays = () => <Act className="btn btn-line btn-sm" run={() => checkPays()} ok="Cobros revisados."><RefreshCw size={18} />Revisar cobros</Act>;
