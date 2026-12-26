import type { Metadata } from "next";
import { ChartColumn, Megaphone, UsersRound } from "lucide-react";
import { Shell } from "@/components/chrome";
import { sponsorData } from "@/server/sponsor";
export const metadata: Metadata = { title: "Panel de la marca", robots: { index: false } };
export default async function L({ children }: { children: React.ReactNode }) { const { u } = await sponsorData(), s = 20; return <Shell who={u.name} sub="Marca ficticia" tabs={[{ href: "/sponsor", label: "Resultados", icon: <ChartColumn size={s} /> }, { href: "/sponsor/campanas", label: "Campañas", icon: <Megaphone size={s} /> }, { href: "/sponsor/creadores", label: "Creadores", icon: <UsersRound size={s} /> }]}>{children}</Shell>; }
