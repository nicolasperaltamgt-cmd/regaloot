import { RealPickup } from "@/real/gifts";
import { demoMode } from "@/server/mode";
import { Title } from "@/components/chrome";
import { PointPicker } from "@/components/point-picker";
import { publicPoint } from "@/domain/views";
import { creatorData } from "@/server/creator";
export default async function P() { if (!demoMode) return <RealPickup />; const { db, c, orders } = await creatorData(); return <><Title sub="Solo vos ves este dato. Tus fans y los comercios nunca se enteran.">Punto de retiro seguro</Title><PointPicker current={c.pointId} pending={orders.filter((o) => ["pagado", "preparando", "en_camino", "disponible"].includes(o.status)).length} points={db.points.filter((p) => p.active || p.id === c.pointId).map(publicPoint)} /></>; }
