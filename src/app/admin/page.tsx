import Link from "next/link";
import { Bars, Columns, Stats } from "@/components/chart";
import { ResetDemo } from "@/components/admin";
import { Title } from "@/components/chrome";
import { ars, num } from "@/domain/finance";
import { weekly } from "@/domain/views";
import { demoMode } from "@/server/mode";
import { RealAdmin } from "@/real/pages";
import { store } from "@/server/store";
export default async function P() {
  if (!demoMode) return <RealAdmin />;
  const db = (await store.read()), ok = db.orders.filter((o) => o.status !== "reembolsado"), sum = (f: (o: (typeof ok)[number]) => number) => ok.reduce((a, o) => a + f(o), 0), gmv = sum((o) => o.costs.price), margin = sum((o) => o.margin);
  const todo: [string, number, string][] = [["Reclamos abiertos", db.claims.filter((k) => k.status === "abierto").length, "reclamos"], ["Mensajes ocultos", db.orders.filter((o) => o.hidden).length, "moderacion"], ["Reportes de perfiles", db.reports.filter((r) => r.status === "abierto").length, "moderacion"], ["Solicitudes comerciales nuevas", db.leads.filter((l) => l.status === "nueva").length, "solicitudes"]];
  const top = db.creators.map((c) => ({ label: c.name, value: ok.filter((o) => o.handle === c.handle).reduce((a, o) => a + o.costs.price, 0) })).sort((a, b) => b.value - a.value).slice(0, 6);
  return <><Title sub="Todo sale de los pedidos ficticios de la demo." side={<ResetDemo />}>Resumen de Regaloot</Title>
    <Stats items={[["Ventas de productos", ars(gmv)], ["Ingresos de Regaloot", ars(sum((o) => o.commission + o.costs.service)), "Comisión y cargo de servicio"], ["Margen estimado", ars(margin), gmv ? `${((margin / gmv) * 100).toLocaleString("es-AR", { maximumFractionDigits: 1 })} % de las ventas` : ""], ["Pedidos", num(ok.length), `${db.creators.length} creadores`]]} />
    <div className="mt-5 grid gap-5 lg:grid-cols-2"><Columns title="Ventas por semana" fmt="ars" data={weekly(ok, (o) => o.events[0].at, (o) => o.costs.price, Date.now())} /><Columns title="Margen por semana" fmt="ars" data={weekly(ok, (o) => o.events[0].at, (o) => Math.max(0, o.margin), Date.now())} /><Bars title="Ventas por creador" fmt="ars" data={top} /><section className="panel"><h2 className="mb-3 text-lg">Pendiente de revisión</h2><ul className="divide-y">{todo.map(([t, n, h]) => <li key={t}><Link href={`/admin/${h}`} className="flex min-h-14 items-center justify-between gap-4 hover:text-brand-ink"><span>{t}</span><b className="font-display text-2xl">{n}</b></Link></li>)}</ul></section></div></>;
}
