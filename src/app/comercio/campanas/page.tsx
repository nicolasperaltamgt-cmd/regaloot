import { notFound } from "next/navigation";
import { demoMode } from "@/server/mode";
import { Title } from "@/components/chrome";
import { Empty } from "@/components/ui";
import { ars, num } from "@/domain/finance";
import { brandOf } from "@/domain/views";
import { merchantData } from "@/server/merchant";
export default async function P() { if (!demoMode) notFound();
  const { db, m, products } = await merchantData(), ids = products.map((p) => p.id), list = db.campaigns.filter((k) => k.products.some((p) => ids.includes(p)));
  return <><Title sub="Marcas que pagan una parte de tus productos. Vos cobrás el precio completo, menos la comisión.">Campañas con tus productos</Title>{list.length ? <ul className="grid gap-4">{list.map((k) => { const o = db.orders.filter((x) => x.campaignId === k.id && x.merchantId === m.id && x.status !== "reembolsado"); return <li key={k.id} className="panel flex flex-wrap items-center gap-x-10 gap-y-4"><div className="flex-1 basis-64"><h2 className="h3">{k.name}</h2><p className="text-muted">{brandOf(db, k.sponsorId)} paga {k.pct} % en {products.filter((p) => k.products.includes(p.id)).map((p) => p.name).join(" y ")}</p></div><p><b className="block font-display text-2xl">{num(o.length)}</b><span className="text-[15px] text-muted">regalos</span></p><p><b className="block font-display text-2xl">{ars(o.reduce((a, x) => a + x.costs.price, 0))}</b><span className="text-[15px] text-muted">en ventas</span></p><span className={`tag ${k.status === "activa" ? "bg-ok-bg text-ok" : "bg-raised text-muted"}`}>{k.status[0].toUpperCase() + k.status.slice(1)}</span></li>; })}</ul> : <Empty title="No hay campañas con tus productos" />}</>;
}
