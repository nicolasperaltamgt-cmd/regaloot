import { demoMode } from "@/server/mode";
import { RealMerchant } from "@/real/partners";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Bars, Columns, Stats } from "@/components/chart";
import { Title } from "@/components/chrome";
import { ars, num } from "@/domain/finance";
import { weekly } from "@/domain/views";
import { merchantData } from "@/server/merchant";
export default async function P({ searchParams }: { searchParams: Promise<{ mp?: string }> }) {
  if (!demoMode) return <RealMerchant mp={(await searchParams).mp} />;
  const { orders, m } = await merchantData(), ok = orders.filter((o) => o.status !== "reembolsado"), sum = (f: (o: (typeof ok)[number]) => number) => ok.reduce((a, o) => a + f(o), 0), todo = orders.filter((o) => o.status === "pagado" || o.status === "preparando").length;
  const by = [...new Set(ok.map((o) => o.product))].map((label) => ({ label, value: ok.filter((o) => o.product === label).length })).sort((a, b) => b.value - a.value).slice(0, 6);
  return <><Title sub={m.about}>Ventas de {m.name}</Title>{todo > 0 && <Link href="/comercio/pedidos" className="mb-5 flex items-center justify-between rounded-[22px] bg-brand p-5 text-lg font-semibold text-onbrand">{todo === 1 ? "Hay un pedido para despachar" : `Hay ${todo} pedidos para despachar`}<ArrowRight /></Link>}<Stats items={[["Ventas", ars(sum((o) => o.price)), "Últimas 8 semanas"], ["Comisión de Regaloot", ars(sum((o) => o.commission)), `${m.commission} %, valor supuesto`], ["Te queda", ars(sum((o) => o.net)), "Antes de tus impuestos"], ["Pedidos", num(ok.length)]]} /><div className="mt-5 grid gap-5 lg:grid-cols-2"><Columns title="Ventas por semana" fmt="ars" data={weekly(ok, (o) => o.at, (o) => o.price, Date.now())} /><Bars title="Más regalados" data={by} /></div></>;
}
