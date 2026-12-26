import Link from "next/link";
import { Gift } from "lucide-react";
import { ars } from "@/domain/finance";
import type { PublicCreator, WishView } from "@/domain/views";
import { Avatar, Photo } from "./ui";

/** Elige texto blanco o negro según el contraste con el color que puso el creador. */
export function on(hex: string) {
  const l = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const L = 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
  return 1.05 / (L + 0.05) > (L + 0.05) / 0.053 ? "#ffffff" : "#0b0b10";
}

export function CreatorCard({ c, className = "", priority }: { c: PublicCreator; className?: string; priority?: boolean }) {
  return (
    <Link href={`/${c.handle}`} className={`group relative block aspect-[4/5] overflow-hidden rounded-[26px] bg-surface text-white ${className}`}>
      <Photo p={c.cover} alt="" sizes="(max-width: 640px) 75vw, 320px" priority={priority} className="transition duration-500 group-hover:scale-[1.04]" />
      <span className="absolute inset-0 bg-linear-to-t from-black/88 via-black/25 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 p-5"><Avatar p={c.avatar} name={c.name} size={60} className="ring-3 ring-white" /><span className="mt-3 block font-display text-2xl font-bold leading-tight">{c.name}</span><span className="block text-white/85">@{c.handle}</span></span>
      <span className="absolute left-4 top-4 flex flex-wrap gap-1.5">{c.socials.kick && <span className="tag bg-brand text-onbrand">Kick</span>}<span className="tag bg-black/70 text-white">{c.niche}</span>{c.demo && <span className="tag bg-white text-[#0b0b10]">Perfil de ejemplo</span>}</span>
    </Link>
  );
}

export function WishCard({ w, handle, accent, big }: { w: WishView; handle: string; accent: string; big?: boolean }) {
  const gone = w.left < 1, off = gone || !w.stock;
  return (
    <article className={`group flex flex-col ${big ? "md:col-span-2 md:row-span-2" : ""}`}>
      <Link href={off ? `/producto/${w.productId}` : `/${handle}/regalar/${w.productId}`} className={`relative block overflow-hidden rounded-[22px] bg-surface ${big ? "aspect-square md:aspect-auto md:flex-1" : "aspect-square"}`}>
        <Photo p={w.photo} alt={w.name} sizes={big ? "(max-width: 768px) 50vw, 560px" : "(max-width: 768px) 50vw, 290px"} className={`transition duration-500 group-hover:scale-[1.04] ${off ? "opacity-45" : ""}`} />
        {w.sponsor && !off && <span className="absolute left-2.5 top-2.5 rounded-xl bg-white px-2.5 py-1.5 text-[13px] font-semibold leading-tight text-[#0b0b10]"><span className="block font-normal">Patrocinado</span>{w.sponsor.brand} paga {w.sponsor.pct} %</span>}
        {off && <span className="tag absolute left-2.5 top-2.5 bg-black/80 text-white">{gone ? "Ya se lo regalaron" : "Sin stock"}</span>}
      </Link>
      <div className="flex flex-col pt-3.5">
        <p className="truncate text-sm text-muted">{w.merchant}</p>
        <h3 className={`mt-0.5 line-clamp-2 font-sans font-semibold leading-snug tracking-normal ${big ? "text-lg" : "min-h-11 text-base"}`}>{w.name}</h3>
        {big && w.note && <p className="mt-1 text-muted">«{w.note}»</p>}
        <p className="mb-3 mt-1 font-display text-xl font-bold">{ars(w.price)}</p>
        {off ? <span className="btn btn-sm bg-surface text-muted">No disponible</span> : <Link href={`/${handle}/regalar/${w.productId}`} aria-label={`Regalar ${w.name}`} className="btn btn-sm hover:brightness-110" style={{ background: accent, color: on(accent) }}><Gift size={18} />Regalar</Link>}
      </div>
    </article>
  );
}
