import type { Metadata } from "next";
import { Bell, Gift, House, ListChecks, MapPin, Megaphone, MessageCircle, RotateCcw, UserRound } from "lucide-react";
import { Shell } from "@/components/chrome";
import { fresh } from "@/domain/asks";
import { demoMode } from "@/server/mode";
import { creatorData } from "@/server/creator";
export const metadata: Metadata = { title: "Mi panel", robots: { index: false } };
export default async function L({ children }: { children: React.ReactNode }) {
  const { c, db, orders } = await creatorData(), s = 21;
  if (!demoMode) return <Shell who={c.name} sub={`@${c.handle}`} bottom tabs={[{ href: "/panel", label: "Inicio", icon: <House size={s} /> }, { href: "/panel/wishlist", label: "Pedidos", icon: <ListChecks size={s} />, dot: fresh(db, c.handle).length > 0 }, { href: "/panel/regalos", label: "Regalos", icon: <Gift size={s} />, dot: db.gifts.some((g) => g.handle === c.handle && g.state === "enviado") }, { href: "/panel/punto", label: "Retiro", icon: <MapPin size={s} />, dot: !c.pickup }, { href: "/panel/perfil", label: "Perfil", icon: <UserRound size={s} /> }]}>{children}</Shell>;
  return <Shell who={c.name} sub={`@${c.handle}`} bottom tabs={[
    { href: "/panel", label: "Inicio", icon: <House size={s} /> }, { href: "/panel/regalos", label: "Regalos", icon: <Gift size={s} />, dot: orders.some((o) => o.status === "disponible") }, { href: "/panel/wishlist", label: "Mi lista", icon: <ListChecks size={s} /> }, { href: "/panel/punto", label: "Retiro", icon: <MapPin size={s} /> },
    { href: "/panel/mensajes", label: "Mensajes", icon: <MessageCircle size={s} />, dot: orders.some((o) => o.flagged && o.hidden) }, { href: "/panel/devoluciones", label: "Devoluciones", icon: <RotateCcw size={s} /> }, { href: "/panel/alertas", label: "Alertas para OBS", icon: <Bell size={s} /> }, { href: "/panel/campanas", label: "Campañas", icon: <Megaphone size={s} /> }, { href: "/panel/perfil", label: "Perfil y privacidad", icon: <UserRound size={s} /> },
  ]}>{children}</Shell>;
}
