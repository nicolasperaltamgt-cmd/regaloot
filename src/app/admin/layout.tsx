import type { Metadata } from "next";
import { Building2, Calculator, ChartColumn, FileClock, Inbox, MapPin, Megaphone, Package, RotateCcw, ShieldAlert, Tags, UsersRound, Wallet } from "lucide-react";
import { Shell } from "@/components/chrome";
import { requireRole } from "@/server/auth";
import { demoMode } from "@/server/mode";
import { store } from "@/server/store";
export const metadata: Metadata = { title: "Administración", robots: { index: false } };
export default async function L({ children }: { children: React.ReactNode }) {
  const u = await requireRole("admin"), db = (await store.read()), s = 20, t = (x: string, label: string, icon: React.ReactNode, dot = false) => ({ href: `/admin${x}`, label, icon, dot });
  if (!demoMode) return <Shell who={u.name} sub="Administración" tabs={[t("", "Resumen", <ChartColumn size={s} />), t("/usuarios", "Streamers", <UsersRound size={s} />, db.creators.some((c) => c.proof && !c.suspended)), t("/regalos", "Regalos y precios", <Wallet size={s} />, db.gifts.some((g) => !!g.asked && g.state !== "reembolsado" || ["pagado", "devolviendo"].includes(g.state))), t("/pedidos", "Pedidos", <Package size={s} />), t("/moderacion", "Moderación", <ShieldAlert size={s} />, db.reports.some((r) => r.status === "abierto")), t("/solicitudes", "Solicitudes", <Inbox size={s} />, db.leads.some((l) => l.status === "nueva")), t("/auditoria", "Auditoría", <FileClock size={s} />)]}>{children}</Shell>;
  return <Shell who={u.name} sub="Administración" tabs={[t("", "Resumen", <ChartColumn size={s} />), t("/simulador", "Simulador", <Calculator size={s} />), t("/pedidos", "Pedidos", <Package size={s} />), t("/reclamos", "Reclamos", <RotateCcw size={s} />, db.claims.some((k) => k.status === "abierto")), t("/usuarios", "Usuarios", <UsersRound size={s} />), t("/comercios", "Comercios", <Building2 size={s} />), t("/productos", "Productos", <Tags size={s} />), t("/finanzas", "Finanzas", <Wallet size={s} />), t("/campanas", "Campañas", <Megaphone size={s} />), t("/puntos", "Puntos", <MapPin size={s} />), t("/moderacion", "Moderación", <ShieldAlert size={s} />, db.reports.some((r) => r.status === "abierto")), t("/solicitudes", "Solicitudes", <Inbox size={s} />, db.leads.some((l) => l.status === "nueva")), t("/auditoria", "Auditoría", <FileClock size={s} />)]}>{children}</Shell>;
}
