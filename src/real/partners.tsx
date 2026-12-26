import Link from "next/link";
import { AddProduct, CheckRow, MerchantSale, ReviewPartner } from "@/components/partners";
import { Toggle } from "@/components/admin";
import { Stats } from "@/components/chart";
import { Title } from "@/components/chrome";
import { Empty, Photo } from "@/components/ui";
import { ars, num } from "@/domain/finance";
import { GIFT, merchantGifts } from "@/domain/gifts";
import { requirements, stage, STAGE_NAME } from "@/domain/launch";
import { catalog, TAX } from "@/domain/partners";
import { day } from "@/domain/views";
import { me, requireRole } from "@/server/auth";
import { connectReady } from "@/server/mp-auth";
import { payMode } from "@/server/pay";
import { store } from "@/server/store";

const STATUS = { pendiente: "En revisión", aprobado: "Aprobado", rechazado: "Rechazado", suspendido: "Suspendido" } as const;
export const REAL_CATS = ["Gaming", "Tecnología", "Periféricos", "Streaming", "Indumentaria", "Accesorios", "Decoración", "Otros"] as const;
const mine = async () => { const u = await requireRole("comercio"), db = await store.read(); return { u, db, m: db.merchants.find((x) => x.id === u.ref)! }; };

export async function RealMerchant({ mp }: { mp?: string }) {
  const { db, m } = await mine(), sales = merchantGifts(db, m.id).filter((g) => !g.test && !["reembolsado", "devolviendo"].includes(g.state)), sum = (f: (g: (typeof sales)[number]) => number) => sales.reduce((a, g) => a + f(g), 0), status = m.status ?? "pendiente";
  return <><Title sub={m.about}>{m.name}</Title>
    {mp && <p role="status" className={`mb-5 rounded-2xl p-4 font-medium ${mp === "ok" ? "bg-ok-bg text-ok" : "bg-bad-bg text-bad"}`}>{mp === "ok" ? "Mercado Pago quedó vinculado." : mp === "no-disponible" ? "La vinculación todavía no está disponible." : "No pudimos vincular la cuenta. Probá de nuevo."}</p>}
    <section className="panel mb-5"><h2 className="h3">Estado: {STATUS[status]}</h2>
      <p className="mt-2 text-muted">{status === "pendiente" ? "Revisamos el CUIT y los datos a mano. Mientras tanto podés cargar tus productos; se publican cuando aprobemos el alta." : status === "aprobado" ? `Comisión acordada: ${m.commission} % del precio del producto (el envío no paga comisión).` : "Escribinos desde «Ayuda» para saber el motivo."}</p>
      {status === "aprobado" && <div className="mt-4">{m.mp ? <p><span className="tag bg-ok-bg text-ok">Mercado Pago vinculado{m.mp.test ? " (cuenta de prueba)" : ""}</span></p> : connectReady() ? <a className="btn btn-main" href="/api/pagos/mercadopago/conectar">Vincular Mercado Pago</a> : <p className="text-muted">La vinculación con Mercado Pago se habilita pronto.</p>}<p className="hint mt-2">Sin cuenta vinculada tus productos no se muestran. El dinero de cada venta entra directo a tu cuenta.</p></div>}
    </section>
    <Stats items={[["Ventas", ars(sum((g) => g.price))], ["Comisión de Regaloot", ars(sum((g) => g.fee))], ["Pedidos", num(sales.length)]]} /><p className="hint mt-3">Los montos no descuentan los costos de Mercado Pago ni tus impuestos.</p></>;
}
export async function RealMerchantOrders() {
  const { db, m } = await mine(), list = merchantGifts(db, m.id);
  return <><Title sub="Los datos de entrega se ven solo cuando los pedís y queda registrado.">Pedidos</Title>{list.length ? <ul className="grid gap-4">{list.map((g) => <li key={g.id} className="panel grid gap-3"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="h3 break-words">{g.item}</h2><p className="text-muted">{g.code}, {g.day}, {ars(g.price)} (comisión {ars(g.fee)}){g.test ? ", PRUEBA" : ""}</p></div><span className="tag bg-info-bg text-brand-ink">{GIFT[g.state]}</span></div>{g.track && <p>Seguimiento: {g.track}</p>}{g.asked && <p className="rounded-2xl bg-warn-bg p-3 text-warn">El comprador pidió la devolución. No lo envíes hasta que el equipo responda.</p>}<MerchantSale g={g} /></li>)}</ul> : <Empty title="Todavía no tenés pedidos" />}</>;
}
export async function Catalog({ cat }: { cat: string }) {
  const db = await store.read(), list = catalog(db, cat), u = await me(), mode = await payMode();
  return <div className="wrap pb-24 pt-8"><h1 className="h2">Catálogo</h1><p className="mt-3 text-lg text-muted">Productos de comercios aprobados, que los venden y envían ellos.</p>
    <nav className="my-6 flex flex-wrap gap-2" aria-label="Categorías">{["", ...REAL_CATS].map((c) => <Link key={c || "todo"} href={c ? `/catalogo?cat=${encodeURIComponent(c)}` : "/catalogo"} aria-current={c === cat ? "page" : undefined} className="chip aria-[current=page]:!bg-ink aria-[current=page]:!text-surface">{c || "Todo"}</Link>)}</nav>
    {list.length ? <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">{list.map((p) => <li key={p.id} className="flex flex-col gap-2"><span className="relative block aspect-square overflow-hidden rounded-[20px]"><Photo p={p.photo} alt={p.name} sizes="(max-width: 640px) 95vw, 300px" /></span><b className="leading-snug">{p.name}</b><p><b className="font-display text-xl">{ars(p.price)}</b><span className="block text-sm text-muted">{p.shipCost ? `Envío ${ars(p.shipCost)}` : "Envío incluido"}. Vende {p.merchant}.</span></p><p className="text-sm text-muted">{p.desc}</p><details className="text-sm text-muted"><summary className="min-h-11 cursor-pointer py-2">Envío y devoluciones</summary><p>{p.shipping}</p><p className="mt-2">{p.returns}</p></details>{u?.role === "creador" && <div className="mt-auto"><AddProduct id={p.id} name={p.name} /></div>}</li>)}</ul> : <Empty title="Todavía no hay productos">Estamos sumando los primeros comercios. <Link href="/comercios" className="text-brand-ink underline">¿Tenés uno?</Link></Empty>}
    {mode === "off" && list.length > 0 && <p className="hint mt-8">Las compras todavía no están abiertas. No se cobra nada.</p>}</div>;
}
export async function RealAdminPartners() {
  const db = await store.read(), list = db.merchants.filter((m) => m.status).sort((a, b) => (b.at ?? 0) - (a.at ?? 0));
  return <><Title sub="Antes de aprobar, verificá el CUIT en la constancia de inscripción de ARCA.">Comercios</Title>{list.length ? <ul className="grid gap-4">{list.map((m) => <li key={m.id} className="panel grid gap-3"><div className="flex flex-wrap items-start justify-between gap-3"><h2 className="h3">{m.name}</h2><span className="tag bg-info-bg text-brand-ink">{STATUS[m.status!]}</span></div><p className="text-muted">{m.legalName}, CUIT {m.cuit}, {m.taxStatus ? TAX[m.taxStatus] : ""}. {db.users.find((u) => u.ref === m.id && u.role === "comercio")?.email}, {m.phone}. Alta {day(m.at ?? 0)}.</p><p>{m.about}</p><p className="text-sm text-muted">Envíos: {m.shipping}</p><p className="text-sm text-muted">Devoluciones: {m.returns}</p><p className="text-sm">{num(db.products.filter((p) => p.merchantId === m.id).length)} productos. Mercado Pago: {m.mp ? (m.mp.test ? "cuenta de prueba" : "vinculado") : "sin vincular"}.</p><ReviewPartner m={{ id: m.id, name: m.name, status: m.status!, commission: m.commission }} /></li>)}</ul> : <Empty title="Todavía no hay solicitudes">El formulario está en /comercios.</Empty>}</>;
}
export async function RealAdminProducts() {
  const db = await store.read();
  return <><Title sub="Pausar un producto lo saca del catálogo.">Productos</Title>{db.products.length ? <ul className="divide-y border-y">{db.products.map((p) => <li key={p.id} className="flex flex-wrap items-center gap-4 py-3"><span className="min-w-0 flex-1 basis-52"><b className="block break-words">{p.name}</b><span className="text-sm text-muted">{db.merchants.find((m) => m.id === p.merchantId)?.name}, {ars(p.price)}, stock {num(p.stock)}{p.active ? "" : ", pausado"}</span></span><Toggle kind="producto" id={p.id} label={`${p.active ? "Pausar" : "Activar"} ${p.name}`}>{p.active ? "Pausar" : "Activar"}</Toggle></li>)}</ul> : <Empty title="Todavía no hay productos" />}</>;
}
export async function RealAdminLaunch() {
  const db = await store.read(), mode = await payMode(), req = requirements(process.env, db), ready = req.every((r) => r.ok), approval = db.checks.find((c) => c.id === "aprobacion");
  return <><Title sub="La plata real solo se habilita con todo cumplido y tu aprobación.">Lanzamiento</Title>
    <Stats items={[["Etapa", STAGE_NAME[stage(process.env)], "Variable LAUNCH_STAGE"], ["Cobro", mode === "off" ? "Apagado" : mode === "test" ? "Solo prueba" : "REAL"], ["Requisitos", `${req.filter((r) => r.ok).length} de ${req.length}`]]} />
    <section className="panel mt-5"><h2 className="h3">Verificaciones automáticas</h2><ul className="mt-3 divide-y">{req.filter((r) => !r.manual).map((r) => <li key={r.id} className="flex flex-wrap justify-between gap-3 py-3"><span>{r.label}</span><span className={`tag ${r.ok ? "bg-ok-bg text-ok" : "bg-warn-bg text-warn"}`}>{r.ok ? "Listo" : "Falta"}</span></li>)}</ul></section>
    <section className="panel mt-5"><h2 className="h3">Confirmaciones del fundador</h2><ul className="mt-3 divide-y">{req.filter((r) => r.manual).map((r) => <CheckRow key={r.id} c={r} />)}<CheckRow c={{ id: "aprobacion", label: ready ? "Aprobación final para operar con dinero real" : "Aprobación final (todavía faltan requisitos)", ok: !!approval, note: approval?.note ?? "" }} /></ul></section></>;
}
