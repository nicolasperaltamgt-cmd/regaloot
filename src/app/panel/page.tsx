import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Columns, Stats } from "@/components/chart";
import { Title } from "@/components/chrome";
import { Notices } from "@/components/notices";
import { CopyLink } from "@/components/copy-link";
import { Photo, StatusTag } from "@/components/ui";
import { ars, num } from "@/domain/finance";
import { day, WEEK, weekly } from "@/domain/views";
import { demoMode } from "@/server/mode";
import { RealPanel } from "@/real/pages";
import { creatorData } from "@/server/creator";
export default async function P() {
  if (!demoMode) return <RealPanel />;
  const { c, db, orders, notices } = await creatorData(), now = Date.now(), live = orders.filter((o) => o.status !== "reembolsado"), ready = orders.filter((o) => o.status === "disponible");
  const point = db.points.find((p) => p.id === c.pointId), pending = live.filter((o) => o.status !== "retirado").length;
  return (
    <>
      <Title sub="Así viene tu Regaloot." side={<CopyLink handle={c.handle} />}>Hola, {c.name}</Title>
      {ready.length > 0 && <Link href="/panel/regalos" className="mb-5 flex items-center gap-4 rounded-[22px] bg-brand p-5 text-onbrand"><span className="flex -space-x-4">{ready.slice(0, 3).map((o) => <span key={o.id} className="relative size-14 overflow-hidden rounded-2xl ring-3 ring-brand"><Photo p={o.photo} alt="" sizes="120px" /></span>)}</span><span className="flex-1 text-lg font-semibold leading-snug">{ready.length === 1 ? "Tenés un regalo para retirar" : `Tenés ${ready.length} regalos para retirar`}</span><ArrowRight /></Link>}
      <Stats items={[["Regalos recibidos", num(live.length), "Sin contar reembolsos"], ["Valor total", ars(live.reduce((a, o) => a + o.value, 0))], ["Pendientes", num(pending), "Todavía no retirados"], ["Visitas al perfil", num(c.visits.reduce((a, b) => a + b, 0)), c.demo ? "Últimas 8 semanas, simuladas" : "La medición se conecta en el lanzamiento"]]} />
      <div className="mt-5 grid gap-5 lg:grid-cols-2"><Columns title="Regalos por semana" note={c.demo ? "Incluye datos ficticios" : "Compras simuladas"} data={weekly(live, (o) => o.events[0].at, () => 1, now)} /><Columns title="Visitas por semana" note={c.demo ? "Datos ficticios" : "Sin medición todavía"} data={c.visits.map((value, i) => ({ label: day(now - (7 - i) * WEEK), value }))} /></div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <section className="panel"><div className="mb-2 flex items-center justify-between"><h2 className="h3">Últimos regalos</h2><Link href="/panel/regalos" className="py-2 text-brand-ink underline">Ver todos</Link></div>{orders.length ? <ul className="divide-y">{orders.slice(0, 5).map((o) => <li key={o.id} className="flex items-center gap-4 py-3.5"><span className="relative size-14 shrink-0 overflow-hidden rounded-2xl"><Photo p={o.photo} alt="" sizes="120px" /></span><span className="flex-1"><b className="block truncate">{o.product}</b><span className="text-[15px] text-muted">De {o.from}</span></span><StatusTag s={o.status} /></li>)}</ul> : <p className="py-6 text-muted">Todavía no recibiste regalos. Compartí tu enlace para empezar.</p>}</section>
        <div className="grid content-start gap-5"><section className="panel"><h2 className="h3">Punto de retiro seguro</h2>{point ? <p className="mt-3 flex gap-3"><MapPin className="shrink-0 text-brand-ink" /><span><b>{point.name}</b><span className="block text-muted">{point.hours}</span></span></p> : <p className="mt-3 text-muted">Todavía no elegiste ninguno.</p>}<Link href="/panel/punto" className={`btn btn-sm mt-5 w-full ${point ? "btn-line" : "btn-main"}`}>{point ? "Cambiar punto" : "Elegir punto de retiro seguro"}</Link></section><Notices list={notices.map((n) => ({ ...n, day: day(n.at) }))} /></div>
      </div>
    </>
  );
}
