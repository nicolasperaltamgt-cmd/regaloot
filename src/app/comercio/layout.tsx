import { demoMode } from "@/server/mode";
import type { Metadata } from "next";
import { ChartColumn, Megaphone, Package, RotateCcw, Tags } from "lucide-react";
import { Shell } from "@/components/chrome";
import { merchantData } from "@/server/merchant";
export const metadata: Metadata = { title: "Panel del comercio", robots: { index: false } };
export default async function L({ children }: { children: React.ReactNode }) { const { m, orders } = await merchantData(), s = 20; return <Shell who={m.name} sub={demoMode ? "Comercio ficticio" : "Regaloot Partners"} tabs={[{ href: "/comercio", label: "Resumen", icon: <ChartColumn size={s} /> }, { href: "/comercio/pedidos", label: "Pedidos", icon: <Package size={s} />, dot: orders.some((o) => o.status === "pagado") }, { href: "/comercio/productos", label: "Productos", icon: <Tags size={s} /> }, { href: "/comercio/devoluciones", label: "Devoluciones", icon: <RotateCcw size={s} /> }, { href: "/comercio/campanas", label: "Campañas", icon: <Megaphone size={s} /> }].filter((t) => demoMode || !/devoluciones|campanas/.test(t.href))}>{children}</Shell>; }
