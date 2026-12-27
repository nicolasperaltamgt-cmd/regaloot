"use client";
import Link from "next/link";
import { Gift } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { ars } from "@/domain/finance";
import type { PublicCreator } from "@/domain/views";
import { Mascot } from "./mascot";
import { Photo } from "./ui";
/** Portada: foto fundida al negro, un aviso de regalo y la lista del creador. En el celular la lista va debajo, sin superponerse. */
export function HeroScene({ creator: c, wishes = [] }: { creator?: PublicCreator; wishes?: { id: string; name: string; price: number; photo: string }[] }) {
  const still = useReducedMotion(), pop = (delay: number) => ({ initial: still ? false as const : { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { type: "spring" as const, stiffness: 200, damping: 20, delay } });
  return <div className="lg:static">
    <div className="relative h-[400px] overflow-hidden rounded-[28px] sm:h-[500px] lg:absolute lg:inset-y-0 lg:left-[47%] lg:-right-[max(0px,calc((100vw-1240px)/2))] lg:h-auto lg:rounded-none">
      <Photo p="/img/apertura" alt="Un streamer abre sorprendido una caja de regalo amarilla con auriculares adentro" sizes="(max-width: 1024px) 95vw, 900px" priority className="-scale-x-100 object-[75%_15%]" />
      <span className="absolute inset-0 hidden bg-[linear-gradient(to_right,var(--bg),transparent_26%,transparent_70%,var(--bg)),linear-gradient(to_top,var(--bg),transparent_22%)] lg:block" />
      {c && <motion.p {...pop(0.25)} className="absolute bottom-5 left-5 flex max-w-[215px] sm:max-w-[260px] items-center gap-3 rounded-2xl border-2 border-brand bg-[#100f0c] p-3.5 text-white lg:bottom-12 lg:left-[14%]"><Gift size={32} className="shrink-0 text-brand" /><span className="leading-snug"><b className="block font-display text-lg">¡Nuevo regalo!</b><span className="text-[15px]">Santi te regaló unos auriculares</span></span></motion.p>}
      <motion.div {...pop(0.75)} className="absolute bottom-0 right-3 lg:bottom-0 lg:right-[max(20px,calc((100vw-1240px)/2+70px))]"><Mascot size={190} className="max-sm:!h-[140px] max-sm:!w-auto" /></motion.div>
    </div>
    {c && <motion.div {...pop(0.5)} className="mt-4 rounded-[26px] border bg-[#12110e] p-4 text-white lg:hidden xl:absolute xl:right-5 xl:top-[9%] xl:mt-0 xl:block xl:w-[270px]">
      <Link href={`/${c.handle}`} className="mb-3 flex items-baseline justify-between gap-2 hover:underline"><b className="font-display text-xl">Lista de {c.name.split(" ")[0]}</b><span className="text-sm text-[#b0ada3]">Ejemplo</span></Link>
      <ul className="grid gap-2.5">{wishes.map((w) => <li key={w.id}><Link href={`/${c.handle}/regalar/${w.id}`} aria-label={`Regalar ${w.name}`} className="flex items-center gap-3 rounded-2xl bg-[#201e1a] p-2 transition hover:bg-[#2d2a24]"><span className="relative size-14 shrink-0 overflow-hidden rounded-xl"><Photo p={w.photo} alt="" sizes="110px" /></span><span className="flex-1 leading-tight"><span className="line-clamp-2 text-[15px]">{w.name}</span><b className="font-display">{ars(w.price)}</b></span><span className="grid size-10 shrink-0 place-items-center rounded-xl border border-brand text-brand"><Gift size={19} /></span></Link></li>)}</ul>
    </motion.div>}
  </div>;
}
