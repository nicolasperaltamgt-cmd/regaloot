import { demoOnly } from "@/server/mode";
import { Title } from "@/components/chrome";
import { Messages } from "@/components/messages";
import { creatorData } from "@/server/creator";
export default async function P() { demoOnly(); const { orders } = await creatorData(); return <><Title sub="Los mensajes agresivos o que piden datos privados quedan ocultos hasta que los revises.">Mensajes de tu comunidad</Title><Messages list={orders.filter((o) => o.message).slice(0, 60)} /></>; }
