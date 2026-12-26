"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, Minus, Plus, Search, Star, Trash2 } from "lucide-react";
import { ars } from "@/domain/finance";
import { CATS } from "@/domain/types";
import { editWish, moveWish, toggleWish } from "@/server/actions";
import { fold } from "./search";
import { Empty, Photo, useAct } from "./ui";
import { WishToggle } from "./wish-toggle";
type W = { id: string; productId: string; name: string; photo: string; price: number; max: number; got: number; featured: boolean; note: string; active: boolean };
export function WishEditor({ wishes, products }: { name: string; wishes: W[]; products: { id: string; name: string; cat: string; price: number; photo: string }[] }) {
  const [tab, setTab] = useState(wishes.length ? "lista" : "catalogo"), [q, setQ] = useState(""), [cat, setC] = useState(""), [act, busy] = useAct();
  const save = (w: W, p: Partial<W>) => act(() => editWish({ id: w.id, max: w.max, featured: w.featured, note: w.note, ...p }));
  const list = products.filter((p) => (!cat || p.cat === cat) && fold(p.name + p.cat).includes(fold(q)));
  return (
    <>
      <div className="mb-6 flex gap-2" role="group" aria-label="Vista">{[["lista", `En mi lista (${wishes.length})`], ["catalogo", "Sumar productos"]].map(([k, t]) => <button key={k} className="chip" aria-pressed={tab === k} onClick={() => setTab(k)}>{t}</button>)}</div>
      {tab === "lista" ? wishes.length ? <ul className="grid gap-3">{wishes.map((w, i) => <li key={w.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[22px] bg-surface p-4"><span className="relative size-20 shrink-0 overflow-hidden rounded-2xl"><Photo p={w.photo} alt="" sizes="160px" /></span><div className="flex-1 basis-44"><b className="block leading-snug">{w.name}</b><p className="text-muted">{ars(w.price)}{!w.active && " / Sin stock"}</p><p className="text-[15px] text-muted">{w.got >= w.max ? "Completo: ya no se puede regalar" : `Recibiste ${w.got} de ${w.max}`}</p></div>
        <input aria-label={`Nota para ${w.name}`} key={w.note} defaultValue={w.note} maxLength={80} placeholder="Nota para tu comunidad" className="field order-last basis-full lg:order-none lg:flex-1 lg:basis-48" onBlur={(e) => e.target.value !== w.note && save(w, { note: e.target.value })} />
        <div className="flex items-center rounded-xl bg-raised" role="group" aria-label={`Cantidad de ${w.name}`}><button className="icon-btn" disabled={busy || w.max <= Math.max(1, w.got)} aria-label="Uno menos" onClick={() => save(w, { max: w.max - 1 })}><Minus size={18} /></button><span className="min-w-6 text-center font-semibold">{w.max}</span><button className="icon-btn" disabled={busy || w.max >= 20} aria-label="Uno más" onClick={() => save(w, { max: w.max + 1 })}><Plus size={18} /></button></div>
        <div className="flex"><button className="icon-btn" aria-label={w.featured ? "Quitar de destacados" : "Destacar"} aria-pressed={w.featured} disabled={busy} onClick={() => save(w, { featured: !w.featured })}><Star size={20} className={w.featured ? "fill-brand-ink text-brand-ink" : "text-muted"} /></button><button className="icon-btn" aria-label="Subir" disabled={busy || !i} onClick={() => act(() => moveWish({ id: w.id, dir: -1 }))}><ArrowUp size={20} /></button><button className="icon-btn" aria-label="Bajar" disabled={busy || i === wishes.length - 1} onClick={() => act(() => moveWish({ id: w.id, dir: 1 }))}><ArrowDown size={20} /></button><button className="icon-btn text-bad" aria-label={`Quitar ${w.name}`} disabled={busy} onClick={() => act(() => toggleWish({ productId: w.productId }), "Lo sacaste de tu lista.")}><Trash2 size={20} /></button></div></li>)}</ul> : <Empty title="Tu lista está vacía">Sumá productos para que tu comunidad sepa qué regalarte.</Empty> : <>
        <div className="relative"><Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" /><input aria-label="Buscar productos" className="field pl-12" placeholder="Buscar en el catálogo" value={q} onChange={(e) => setQ(e.target.value)} /></div><div className="row-scroll my-4"><button className="chip" aria-pressed={!cat} onClick={() => setC("")}>Todo</button>{CATS.map((c) => <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setC(cat === c ? "" : c)}>{c}</button>)}</div>
        <ul className="grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-3 xl:grid-cols-4">{list.map((p) => <li key={p.id} className="flex flex-col"><span className="relative block aspect-square overflow-hidden rounded-[20px] bg-surface"><Photo p={p.photo} alt="" sizes="(max-width: 768px) 50vw, 260px" /></span><b className="mt-2.5 leading-snug">{p.name}</b><span className="mb-3 text-muted">{ars(p.price)}</span><div className="mt-auto"><WishToggle small id={p.id} has={wishes.some((w) => w.productId === p.id)} /></div></li>)}</ul>{!list.length && <Empty title="No encontramos ese producto">Probá con otra palabra.</Empty>}</>}
    </>
  );
}
