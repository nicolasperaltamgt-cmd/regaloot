import { RealReceived } from "@/real/gifts";
import { demoMode } from "@/server/mode";
import { Title } from "@/components/chrome";
import { Gifts } from "@/components/gifts";
import { day } from "@/domain/views";
import { creatorData } from "@/server/creator";
export default async function P() { if (!demoMode) return <RealReceived />; const { orders } = await creatorData(); return <><Title sub="Cuando un regalo está disponible, mostrás el código en tu punto y listo.">Tus regalos</Title><Gifts orders={orders.map((o) => ({ ...o, day: day(o.events[0].at) }))} /></>; }
