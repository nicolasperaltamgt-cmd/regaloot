import Link from "next/link";
import { Title } from "@/components/chrome";
import { Avatar } from "@/components/ui";
import { ars, num } from "@/domain/finance";
import { sponsorData } from "@/server/sponsor";
export default async function P() {
  const { db, list } = await sponsorData(), hs = [...new Set(list.flatMap((x) => x.k.handles))], all = list.flatMap((x) => x.p.orders);
  return <><Title sub="Quiénes participan de tus campañas y cuánto vendieron.">Creadores participantes</Title><ul className="divide-y border-y">{hs.map((h) => { const c = db.creators.find((x) => x.handle === h)!, o = all.filter((x) => x.handle === h); return <li key={h} className="flex flex-wrap items-center gap-x-8 gap-y-3 py-5"><Avatar p={c.avatar} name={c.name} size={60} /><div className="flex-1 basis-40"><Link href={`/${h}`} className="text-lg font-bold hover:underline">{c.name}</Link><p className="text-muted">{c.niche}</p></div><p><b className="block">{num(c.visits.reduce((a, b) => a + b, 0))}</b><span className="text-[15px] text-muted">visitas simuladas</span></p><p><b className="block">{num(o.length)}</b><span className="text-[15px] text-muted">regalos</span></p><p><b className="block">{ars(o.reduce((a, x) => a + x.costs.price, 0))}</b><span className="text-[15px] text-muted">en ventas</span></p></li>; })}</ul></>;
}
