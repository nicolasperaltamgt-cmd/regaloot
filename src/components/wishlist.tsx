"use client";
import { useState } from "react";
import { LayoutGrid } from "lucide-react";
import type { Profile } from "@/domain/views";
import { WishCard } from "./cards";
import { Empty, Photo } from "./ui";

const RANGES: [string, number, number][] = [["Cualquier precio", 0, Infinity], ["Hasta $50.000", 0, 50000], ["$50.000 a $150.000", 50000, 150000], ["Más de $150.000", 150000, Infinity]];
export function Wishlist({ p }: { p: Profile }) {
  const [tab, setTab] = useState("lista"), [cat, setCat] = useState(""), [range, setRange] = useState(0), [sort, setSort] = useState("");
  const c = p.creator, cats = [...new Set(p.wishes.map((w) => w.cat))];
  const list = p.wishes.filter((w) => (!cat || w.cat === cat) && w.price >= RANGES[range][1] && w.price <= RANGES[range][2])
    .sort((a, b) => Number(b.left > 0) - Number(a.left > 0) || (sort === "menor" ? a.price - b.price : sort === "mayor" ? b.price - a.price : Number(b.featured) - Number(a.featured)));
  const plain = !cat && !range && !sort;
  return (
    <div className="lg:pt-6">
      <div role="tablist" aria-label="Secciones del perfil" className="mb-6 flex gap-6">{[["lista", "Lista de regalos"], ["gracias", "Agradecimientos"]].map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className="min-h-11 font-display text-xl font-bold text-muted aria-selected:text-ink sm:text-2xl">{t}</button>)}</div>
      {tab === "gracias" ? (p.thanks.length ? <ul className="grid gap-4 sm:grid-cols-2">{p.thanks.map((t) => <li key={t.id} className="flex gap-4 rounded-[22px] bg-surface p-4"><span className="relative size-20 shrink-0 overflow-hidden rounded-2xl"><Photo p={t.photo} alt="" sizes="160px" /></span><div><p className="font-semibold leading-snug">{t.text}</p><p className="mt-1.5 text-sm text-muted">Para {t.to}, por {t.product}</p></div></li>)}</ul> : <Empty title="Todavía no hay agradecimientos">Cuando {c.name} agradezca un regalo, lo vas a ver acá.</Empty>) : !p.wishes.length ? <Empty title="La lista está vacía">{c.name} todavía no eligió productos.</Empty> : <>
        <div className="row-scroll" role="group" aria-label="Colecciones"><button aria-pressed={!cat} onClick={() => setCat("")} className="relative grid h-24 w-32 shrink-0 content-between overflow-hidden rounded-[20px] bg-surface p-3.5 text-left font-semibold outline-offset-2 aria-pressed:ring-3 aria-pressed:ring-ink"><LayoutGrid size={22} />Todo</button>
          {cats.map((k) => <button key={k} aria-pressed={cat === k} onClick={() => setCat(cat === k ? "" : k)} className="relative h-24 w-32 shrink-0 overflow-hidden rounded-[20px] text-left font-semibold text-white outline-offset-2 aria-pressed:ring-3 aria-pressed:ring-ink"><Photo p={p.wishes.find((w) => w.cat === k)!.photo} alt="" sizes="200px" /><span className="absolute inset-0 bg-black/50" /><span className="absolute bottom-3 left-3.5">{k}</span></button>)}</div>
        <div className="my-6 flex flex-wrap items-center gap-3"><p className="mr-auto text-muted" aria-live="polite">{list.length} {list.length === 1 ? "regalo" : "regalos"}</p>
          <select aria-label="Filtrar por precio" className="field w-auto max-w-full" value={range} onChange={(e) => setRange(+e.target.value)}>{RANGES.map(([t], i) => <option key={t} value={i}>{t}</option>)}</select>
          <select aria-label="Ordenar" className="field w-auto max-w-full" value={sort} onChange={(e) => setSort(e.target.value)}><option value="">Orden de {c.name}</option><option value="menor">Menor precio</option><option value="mayor">Mayor precio</option></select></div>
        {!p.canReceive && <p className="mb-6 rounded-2xl bg-warn-bg p-4 text-warn">{c.name} todavía está terminando de configurar su perfil. Pronto vas a poder enviarle regalos.</p>}
        {list.length ? <div className="grid grid-cols-2 gap-x-3.5 gap-y-9 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">{list.map((w, i) => <WishCard key={w.id} w={w} handle={c.handle} accent={c.accent} big={plain && i === 0 && list.length > 4 && w.left > 0} />)}</div> : <Empty title="Nada en ese rango">Probá con otro precio o categoría.</Empty>}
      </>}
    </div>
  );
}
