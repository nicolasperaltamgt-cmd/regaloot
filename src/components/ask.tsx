"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Armchair, Check, ExternalLink, Gamepad2, Gift, Headphones, Heart, Keyboard, LoaderCircle, Mic, Mouse, Plus, Sun, Ticket, Trash2, X } from "lucide-react";
import type { AskView } from "@/domain/asks";
import { ars } from "@/domain/finance";
import type { BoardItem } from "@/domain/gifts";
import { addToList, answerAsk, ask, deleteAccount } from "@/server/actions";
import { useUrl } from "./share";
import { Act, CopyBtn, Empty, Modal, useAct } from "./ui";

const IDEAS = [["Auriculares", Headphones], ["Teclado", Keyboard], ["Mouse", Mouse], ["Micrófono", Mic], ["Silla", Armchair], ["Luces LED", Sun], ["Joystick", Gamepad2], ["Gift card", Ticket]] as const;
const people = (n: number) => (n === 1 ? "1 persona lo pidió" : `${n} personas lo pidieron`);
type Sent = { handle: string; name: string | null; item: string; count: number };

/** El fan dice para quién es y qué le regalaría. Puede ser cualquier producto y cualquier streamer. */
export function AskForm({ to, init = "", known = [] }: { to?: { handle: string; name: string }; init?: string; known?: { handle: string; name: string }[] }) {
  const id = useId(), [who, setW] = useState(to?.handle ?? init), [item, setI] = useState(""), [sent, setS] = useState<Sent | null>(null), [err, setErr] = useState(""), [busy, setB] = useState(false), router = useRouter();
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setB(true);
    try { const r = await ask({ who, item }); if (r.ok) { setS(r.data); router.refresh(); } else setErr(r.error); } catch { setErr("No hay conexión con el servidor. Probá de nuevo."); }
    setB(false);
  };
  if (sent) return <Done s={sent} again={() => { setS(null); setI(""); }} />;
  return <form onSubmit={send} className="panel relative grid gap-5 border text-ink sm:gap-6 sm:p-8">
    {!to && <div><label className="label" htmlFor={`${id}w`}>¿Para qué streamer?</label><div className="field flex items-center focus-within:border-brand-ink"><span className="text-muted">@</span><input id={`${id}w`} required maxLength={26} autoCapitalize="none" autoComplete="off" spellCheck={false} list={`${id}l`} placeholder="su usuario" className="w-full bg-transparent pl-1 outline-none" value={who} onChange={(e) => setW(e.target.value.replace(/^@/, ""))} /></div><datalist id={`${id}l`}>{known.map((c) => <option key={c.handle} value={c.handle}>{c.name}</option>)}</datalist><p className="hint mt-1.5">Usá el nombre de su canal. Puede no estar en Regaloot todavía.</p></div>}
    <div><label className="label" htmlFor={`${id}i`}>¿Qué le regalarías{to ? ` a ${to.name}` : ""}?</label><input id={`${id}i`} required minLength={3} maxLength={80} autoComplete="off" placeholder="Producto, marca o modelo" className="field" value={item} onChange={(e) => setI(e.target.value)} />
      <div className="mt-2.5 grid grid-cols-4 gap-2 max-[359px]:grid-cols-2">{IDEAS.map(([x, I]) => <button key={x} type="button" className="grid min-h-[74px] place-items-center content-center gap-1.5 rounded-2xl border-[1.5px] bg-raised text-[12px] font-semibold leading-none transition active:scale-95 aria-pressed:border-brand-ink aria-pressed:bg-info-bg sm:text-sm" aria-pressed={item === x} onClick={() => setI(x)}><I size={25} strokeWidth={1.7} className="text-brand-ink" aria-hidden />{x}</button>)}</div>
      {/gift ?card/i.test(item) ? <p className="hint mt-3">Escribí de qué la querés. Por ejemplo: gift card de Rappi o de Steam.</p> : item.trim().length > 2 && <a className="mt-3 inline-flex min-h-11 items-center gap-2 text-brand-ink underline" target="_blank" rel="noopener noreferrer" href={`https://listado.mercadolibre.com.ar/${encodeURIComponent(item.trim().replace(/\s+/g, "-"))}`}><ExternalLink size={18} />Buscar el modelo en Mercado Libre</a>}</div>
    {err && <p role="alert" className="rounded-2xl bg-bad-bg p-4 font-medium text-bad">{err}</p>}
    <button className="btn btn-main min-h-14 text-lg" disabled={busy}>{busy ? <LoaderCircle size={20} className="animate-spin" /> : <Gift size={20} />}Enviar pedido</button>
    <p className="hint -mt-2">Pedirlo es gratis: ahora no se te cobra nada.</p>
  </form>;
}
function Done({ s, again }: { s: Sent; again: () => void }) {
  const url = useUrl(s.name ? `/${s.handle}` : `/crear?u=${s.handle}`);
  return <div className="panel grid justify-items-start gap-4 text-ink" role="status"><span className="grid size-14 place-items-center rounded-full bg-brand text-onbrand"><Check size={28} /></span><h2 className="h3">Pedido enviado</h2>
    <p className="text-lg">«{s.item}» para {s.name ?? `@${s.handle}`}. {s.count > 1 ? `Ya son ${s.count} personas.` : "Sos la primera persona en pedirlo."}</p>
    <p className="text-muted">{s.name ? `${s.name} lo ve en su panel. Si lo acepta, aparece en su lista.` : "Todavía no está en Regaloot. Avisale vos: cuando se sume, va a encontrar tu pedido."}</p>
    <div className="flex w-full flex-wrap gap-3">{s.name ? <Link href={`/${s.handle}`} className="btn btn-main">Ver su lista</Link> : <CopyBtn className="btn btn-main" text={`Te quiero regalar «${s.item}». Sumate a Regaloot, no te piden la dirección: ${url}`}>Copiar mensaje para avisarle</CopyBtn>}<button className="btn btn-line" onClick={again}>Hacer otro pedido</button></div></div>;
}

/** Lista pública del streamer: lo que eligió o aceptó. */
export function AskBoard({ c, list }: { c: { handle: string; name: string }; list: BoardItem[] }) {
  return <div className="grid gap-10 lg:pt-6"><section><h2 className="h2">Lo que quiere {c.name}</h2>{list.length ? <ul className="mt-6 grid gap-3 sm:grid-cols-2">{list.map((a) => <li key={a.id} className="flex flex-wrap items-center gap-4 rounded-[22px] bg-surface p-4"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-info-bg text-brand-ink"><Gift size={24} /></span><span className="min-w-0 flex-1"><b className="block break-words leading-snug">{a.item}</b><span className="text-[15px] text-muted">{a.count ? people(a.count) : "Lo eligió para su lista"}</span></span>{a.given ? <span className="tag bg-ok-bg text-ok">Ya se lo regalaron</span> : <Act className="icon-btn border-[1.5px] text-brand-ink" label={`Yo también le regalaría ${a.item}`} ok="¡Sumado!" run={() => ask({ who: c.handle, item: a.item })}><Heart size={20} /></Act>}{a.price && <Link href={`/${c.handle}/regalar/${a.id}`} aria-label={`Regalar ${a.item} por ${ars(a.price)}`} className="btn btn-main w-full"><Gift size={19} />Regalar, {ars(a.price)}</Link>}</li>)}</ul> : <p className="mt-4 text-lg text-muted">Su lista está vacía. Proponele algo.</p>}</section>
    <section><h2 className="h3 mb-4">¿No está lo que buscás?</h2><AskForm to={c} /></section></div>;
}

/** Panel del streamer: pedidos nuevos arriba, su lista abajo. */
export function ListEditor({ fresh, list }: { fresh: AskView[]; list: AskView[] }) {
  const [item, set] = useState(""), [act, busy] = useAct();
  return <div className="grid gap-9">
    <section><h2 className="h3 mb-4">Pedidos de tu comunidad</h2>{fresh.length ? <ul className="grid gap-3">{fresh.map((a) => <li key={a.id} className="flex flex-wrap items-center gap-3 rounded-[22px] bg-surface p-4"><span className="min-w-0 flex-1 basis-48"><b className="block break-words">{a.item}</b><span className="text-[15px] text-muted">{people(a.count)}</span></span><Act run={() => answerAsk({ id: a.id, to: "quiere" })} ok="Está en tu lista." label={`Lo quiero: ${a.item}`}><Check size={18} />Lo quiero</Act><Act className="btn btn-line btn-sm" run={() => answerAsk({ id: a.id, to: "no" })} label={`No, gracias: ${a.item}`}><X size={18} />No, gracias</Act></li>)}</ul> : <Empty title="No hay pedidos nuevos">Compartí tu enlace para que tu comunidad te proponga regalos.</Empty>}</section>
    <section><h2 className="h3 mb-4">Tu lista</h2><form className="mb-4 flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); act(() => addToList({ item }), "Está en tu lista.", () => set("")); }}><input aria-label="Producto para tu lista" required minLength={3} maxLength={80} className="field flex-1" placeholder="Producto, marca o modelo" value={item} onChange={(e) => set(e.target.value)} /><button className="btn btn-main" disabled={busy}><Plus size={19} />Agregar</button></form>
      {list.length ? <ul className="divide-y border-y">{list.map((a) => <li key={a.id} className="flex items-center gap-4 py-3"><span className="min-w-0 flex-1"><b className="block break-words">{a.item}</b>{a.count > 0 && <span className="text-[15px] text-muted">{people(a.count)}</span>}</span><Act className="icon-btn text-bad" label={`Quitar ${a.item}`} ok="Lo sacaste de tu lista." run={() => answerAsk({ id: a.id, to: "no" })}><Trash2 size={20} /></Act></li>)}</ul> : <p className="text-muted">Todavía no agregaste nada.</p>}</section>
  </div>;
}
export function DeleteAccount() {
  const [open, set] = useState(false), [password, setP] = useState(""), [act, busy] = useAct(), router = useRouter();
  return <section className="mt-10 border-t pt-8"><h2 className="h3">Borrar mi cuenta</h2><p className="mt-2 text-muted">Se borran tu perfil, tu lista, tus fotos y tu email.</p><button className="btn btn-line btn-sm mt-4 text-bad" onClick={() => set(true)}>Borrar mi cuenta</button>
    <Modal open={open} close={() => set(false)} title="¿Borrar tu cuenta?"><form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); act(() => deleteAccount({ password }), "Borramos tu cuenta.", () => router.push("/")); }}><p className="text-muted">No se puede deshacer.</p><div><label className="label" htmlFor="del">Tu contraseña</label><input id="del" type="password" required autoComplete="current-password" className="field" value={password} onChange={(e) => setP(e.target.value)} /></div><button className="btn btn-bad" disabled={busy}>Borrar todo</button></form></Modal></section>;
}
