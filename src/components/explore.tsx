"use client";
import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";
import { ars } from "@/domain/finance";
import { CATS, NICHES } from "@/domain/types";
import type { PublicCreator } from "@/domain/views";
import { CreatorCard } from "./cards";
import { fold } from "./search";
import { Empty, Photo } from "./ui";

type Prod = { id: string; name: string; cat: string; price: number; photo: string; merchant: string; stock: number };
export function Explore({ init, creators, products }: { init: { q: string; ver: string; cat: string; red: string }; creators: PublicCreator[]; products: Prod[] }) {
  const [q, setQ] = useState(init.q), [ver, setVer] = useState(init.ver), [cat, setCat] = useState(init.cat), [sort, setSort] = useState(""), [all, setAll] = useState(init.red === "todas");
  const gifts = ver === "regalos", has = (t: string) => fold(t).includes(fold(q.trim().replace(/^@/, "")));
  const cs = creators.filter((c) => has(`${c.name} ${c.handle} ${c.niche} ${c.bio}`) && (!cat || c.niche === cat) && (all || c.socials.kick));
  const ps = products.filter((p) => has(`${p.name} ${p.cat} ${p.merchant}`) && (!cat || p.cat === cat)).sort((a, b) => (sort === "menor" ? a.price - b.price : sort === "mayor" ? b.price - a.price : 0));
  return (
    <div className="wrap pb-24 pt-8">
      <h1 className="h2">{gifts ? "Todos los regalos" : "Streamers de Kick"}</h1>{!gifts && <p className="mt-3 text-lg text-muted">Regaloot arranca con la comunidad de Kick. <button className="text-brand-ink underline" aria-pressed={all} onClick={() => setAll(!all)}>{all ? "Ver solo los de Kick" : "Ver también otras redes"}</button></p>}
      <div className="mt-6 flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1"><Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={20} /><input id="explorar-q" aria-label="Buscar" className="field pl-12" value={q} onChange={(e) => setQ(e.target.value)} placeholder={gifts ? "Producto, categoría o comercio" : "Nombre o usuario"} /></div>
        <div className="flex gap-2" role="group" aria-label="Qué querés ver">{[["creadores", "Creadores"], ["regalos", "Regalos"]].map(([k, t]) => <button key={k} className="chip flex-1 justify-center" aria-pressed={ver === k} onClick={() => { setVer(k); setCat(""); }}>{t}</button>)}</div>
      </div>
      <div className="row-scroll my-5" role="group" aria-label="Filtrar por categoría"><button className="chip" aria-pressed={!cat} onClick={() => setCat("")}>Todo</button>{(gifts ? CATS : NICHES).map((c) => <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setCat(cat === c ? "" : c)}>{c}</button>)}</div>
      {gifts ? <>
        <div className="mb-6 flex items-center justify-between gap-3"><p className="text-muted" aria-live="polite">{ps.length} {ps.length === 1 ? "regalo" : "regalos"}</p><select aria-label="Ordenar" className="field w-auto" value={sort} onChange={(e) => setSort(e.target.value)}><option value="">Recomendados</option><option value="menor">Menor precio</option><option value="mayor">Mayor precio</option></select></div>
        {ps.length ? <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">{ps.map((p, i) => <Link key={p.id} href={`/producto/${p.id}`} className="group"><span className="relative block aspect-square overflow-hidden rounded-[22px] bg-surface"><Photo p={p.photo} alt="" priority={i < 4} sizes="(max-width: 768px) 50vw, 290px" className="transition duration-500 group-hover:scale-[1.04]" /></span><span className="mt-3 block text-sm text-muted">{p.merchant}</span><span className="block font-semibold leading-snug">{p.name}</span><span className="font-display text-xl font-bold">{ars(p.price)}</span></Link>)}</div> : <Empty title="No encontramos ese regalo">Probá con otra palabra o sacá el filtro de categoría.</Empty>}
      </> : cs.length ? <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">{cs.map((c, i) => <CreatorCard key={c.handle} c={c} priority={i < 4} />)}</div> : <Empty title="No encontramos a ese creador">Revisá cómo se escribe su usuario. Si todavía no está en Regaloot, contale que puede sumarse gratis.</Empty>}
    </div>
  );
}
