"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import type { PublicCreator } from "@/domain/views";
import { Avatar } from "./ui";

export const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export function CreatorSearch({ creators }: { creators: Pick<PublicCreator, "handle" | "name" | "avatar" | "niche" | "demo">[] }) {
  const [q, set] = useState(""), router = useRouter();
  const hits = q.trim() ? creators.filter((c) => fold(`${c.name} ${c.handle} ${c.niche}`).includes(fold(q.trim().replace(/^@/, "")))).slice(0, 5) : [];
  return (
    <form role="search" className="relative" onSubmit={(e) => { e.preventDefault(); router.push(hits.length === 1 ? `/${hits[0].handle}` : `/explorar?q=${encodeURIComponent(q)}`); }}>
      <label htmlFor="buscar" className="sr-only">Buscá a tu creador</label>
      <Search className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-muted" size={22} />
      <input id="buscar" value={q} onChange={(e) => set(e.target.value)} autoComplete="off" placeholder="Buscá a tu creador" className="field h-16 rounded-[20px] pl-14 pr-32 text-lg" />
      <button className="btn btn-ink btn-sm absolute right-2.5 top-2.5">Buscar</button>
      {q.trim() && <div className="absolute inset-x-0 top-[72px] z-20 overflow-hidden rounded-[20px] border bg-raised p-2 shadow-2xl">{hits.map((c) => <Link key={c.handle} href={`/${c.handle}`} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-surface"><Avatar p={c.avatar} name={c.name} size={44} /><span><b className="block leading-tight">{c.name}</b><span className="text-sm text-muted">@{c.handle}{c.demo && " · Perfil de ejemplo"}</span></span></Link>)}{!hits.length && <p className="p-3 text-muted">No encontramos a nadie con ese nombre.</p>}</div>}
    </form>
  );
}
