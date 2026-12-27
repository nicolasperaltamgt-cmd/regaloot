"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BUDGETS, TASTES, type Advice, type Taste } from "@/domain/advice";
import { ars } from "@/domain/finance";
import { askMascot } from "@/server/advice";
import { Mascot } from "./mascot";
import { Avatar, Modal, Photo, toast } from "./ui";
export type Who = { handle: string; name: string; avatar: string };

/** Elegís a quién, cuánto y de qué estilo; la mascota contesta con regalos que están en su lista. */
export function Advisor({ who, start, first, wide, onGo }: { who: Who[]; start: string; first?: Advice; wide?: boolean; onGo?: () => void }) {
  const [handle, setH] = useState(start), [budget, setB] = useState(0), [taste, setT] = useState<Taste>("sorpresa"), [a, setA] = useState<Advice | null>(first ?? null), [busy, setBusy] = useState(!first), seq = useRef(0), still = useReducedMotion();
  const ask = async (h: string, b: number, t: Taste) => { const n = ++seq.current; setH(h); setB(b); setT(t); setBusy(true); const r = await askMascot({ handle: h, budget: b, taste: t }).catch(() => ({ ok: false as const, error: "No hay conexión. Probá de nuevo." })); if (n !== seq.current) return; if (r.ok) setA(r.data); else toast(r.error, true); setBusy(false); };
  useEffect(() => { if (!first) void ask(start, 0, "sorpresa"); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="grid gap-5">
    <div role="group" aria-label="Para quién es" className="row-scroll !mx-0 !px-1">{who.map((c) => <button key={c.handle} type="button" aria-pressed={handle === c.handle} onClick={() => ask(c.handle, budget, taste)} className="group flex w-[84px] shrink-0 flex-col items-center gap-2 rounded-2xl p-1.5 text-center text-sm font-semibold"><span className="rounded-full ring-2 ring-transparent ring-offset-2 ring-offset-bg transition group-hover:ring-line group-aria-pressed:ring-brand-ink"><Avatar p={c.avatar} name={c.name} size={60} /></span><span className="leading-tight group-aria-pressed:text-brand-ink">{c.name}</span></button>)}</div>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Presupuesto y estilo">{BUDGETS.map(([v, t]) => <button key={v} type="button" className="chip" aria-pressed={budget === v} onClick={() => ask(handle, v, taste)}>{t}</button>)}<span className="mx-1 hidden w-px self-stretch bg-line sm:block" />{(Object.keys(TASTES) as Taste[]).map((k) => <button key={k} type="button" className="chip" aria-pressed={taste === k} onClick={() => ask(handle, budget, k)}>{TASTES[k]}</button>)}</div>
    <div className={`transition-opacity ${busy ? "opacity-50" : ""}`} aria-live="polite" aria-busy={busy}>
      <p className="relative min-h-[60px] rounded-[22px] rounded-bl-md bg-brand px-5 py-4 text-lg font-semibold text-onbrand" data-testid="consejo">{a?.text ?? "Estoy mirando su lista…"}</p>
      <AnimatePresence mode="popLayout"><motion.ul key={a ? a.handle + a.picks.map((p) => p.productId).join() : "x"} initial={still || !a ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`mt-4 grid gap-3 ${wide ? "md:grid-cols-3" : ""}`}>{a?.picks.map((p) => <li key={p.productId}><Link href={`/${a.handle}/regalar/${p.productId}`} onClick={onGo} className={`group flex h-full items-center gap-4 rounded-[22px] bg-surface p-3 transition hover:bg-raised ${wide ? "md:flex-col md:items-stretch" : ""}`}><span className={`relative size-20 shrink-0 overflow-hidden rounded-2xl ${wide ? "md:aspect-[4/3] md:h-auto md:w-full" : ""}`}><Photo p={p.photo} alt="" sizes="(max-width: 768px) 100px, 280px" /></span><span className="flex min-w-0 flex-1 flex-col"><b className="leading-snug">{p.name}</b><span className="mt-1 text-[15px] leading-snug text-muted">{p.why}</span><span className="mt-auto flex items-center justify-between gap-2 pt-2 font-display text-lg font-bold">{ars(p.total)}<ArrowRight size={18} className="text-brand-ink transition group-hover:translate-x-1" /></span></span></Link></li>)}</motion.ul></AnimatePresence>
    </div>
    <p className="hint">Los consejos salen de la lista pública, el presupuesto y el estilo de cada streamer. Precio total estimado, con envío y servicio.</p>
  </div>;
}

/** Botón fijo en las páginas públicas. No aparece donde se está comprando, creando la cuenta o ya está el asistente. */
export function MascotHelp({ who }: { who: Who[] }) {
  const path = usePathname(), [open, set] = useState(false), here = who.find((c) => path === `/${c.handle}`), hidden = path === "/" || /^\/(crear|ingresar|pedido|marcas|legales)|\/regalar\//.test(path);
  if (hidden || !who.length) return null;
  return <><button type="button" onClick={() => set(true)} className="group fixed bottom-4 right-4 z-40 flex items-center gap-1 rounded-full border-2 border-brand bg-[#100f0c] py-1 pl-1 pr-5 font-semibold text-white shadow-xl transition hover:-translate-y-0.5"><span className="relative -mt-7 block h-[76px] w-[68px] overflow-hidden rounded-b-full"><Mascot size={104} className="absolute left-1/2 top-0 max-w-none -translate-x-1/2 transition group-hover:scale-105" /></span>¿Qué le regalo?</button>
    <Modal open={open} close={() => set(false)} title={here ? `¿Qué le regalo a ${here.name}?` : "¿Qué le regalo?"}><Advisor who={who} start={here?.handle ?? who[0].handle} onGo={() => set(false)} /></Modal></>;
}
