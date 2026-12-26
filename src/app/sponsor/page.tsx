import Link from "next/link";
import { Bars, Columns, Stats } from "@/components/chart";
import { Title } from "@/components/chrome";
import { ars, num } from "@/domain/finance";
import { day, WEEK } from "@/domain/views";
import { sponsorData } from "@/server/sponsor";
const pc = (a: number, b: number) => `${(b ? (a / b) * 100 : 0).toLocaleString("es-AR", { maximumFractionDigits: 1 })} %`;
export default async function P() {
  const { u, db, list } = await sponsorData(), t = (f: (x: (typeof list)[number]) => number) => list.reduce((a, x) => a + f(x), 0), now = db.seededAt;
  const imp = t((x) => x.p.impressions), clk = t((x) => x.p.clicks), conv = t((x) => x.p.conversions), sales = t((x) => x.p.sales), spent = t((x) => x.p.spent), all = list.flatMap((x) => x.p.orders);
  const by = (key: (o: (typeof all)[number]) => string) => [...new Set(all.map(key))].map((label) => ({ label, value: all.filter((o) => key(o) === label).reduce((a, o) => a + o.costs.price, 0) })).sort((a, b) => b.value - a.value).slice(0, 6);
  return <><Title sub="Impresiones, alcance e interacciones son simulados. Las ventas salen de los pedidos de la demo." side={<Link href="/sponsor/campanas" className="btn btn-main btn-sm">Crear campaña</Link>}>Resultados de {u.name}</Title>
    <section className="mb-5 grid gap-6 rounded-[26px] bg-brand p-6 text-onbrand sm:grid-cols-3 sm:p-8" aria-label="Rendimiento">{[["Ventas generadas", ars(sales)], ["Aporte de la marca", ars(spent)], ["Ventas por cada peso aportado", spent ? `$\u00a0${(sales / spent).toLocaleString("es-AR", { maximumFractionDigits: 2 })}` : "Sin datos"]].map(([l, v]) => <div key={l}><p>{l}</p><p className="mt-1 font-display text-[clamp(1.7rem,3.4vw,2.7rem)] font-bold leading-tight">{v}</p></div>)}</section>
    <Stats items={[["Impresiones", num(imp), "Simuladas"], ["Alcance", num(t((x) => x.p.reach)), "Personas, estimado"], ["Interacciones", num(clk), `${pc(clk, imp)} de las impresiones`], ["Regalos comprados", num(conv), `${pc(conv, clk)} de las interacciones`]]} />
    <div className="mt-5 grid gap-5 lg:grid-cols-2"><Columns title="Impresiones por semana" note="Simuladas" data={Array.from({ length: 8 }, (_, i) => ({ label: day(now - (7 - i) * WEEK), value: t((x) => x.k.impressions[i] ?? 0) }))} /><Columns title="Interacciones por semana" note="Simuladas" data={Array.from({ length: 8 }, (_, i) => ({ label: day(now - (7 - i) * WEEK), value: t((x) => x.k.clicks[i] ?? 0) }))} /><Bars title="Ventas por creador" fmt="ars" data={by((o) => db.creators.find((c) => c.handle === o.handle)!.name)} /><Bars title="Ventas por producto" fmt="ars" data={by((o) => db.products.find((p) => p.id === o.productId)!.name)} /></div></>;
}
