import { tone } from "@/config/covers";
import { demoOnly } from "@/server/mode";
import { AlertEditor } from "@/components/alert-editor";
import { Title } from "@/components/chrome";
import { creatorData } from "@/server/creator";
export default async function P() { demoOnly(); const { c, db } = await creatorData(), w = db.wishes.find((x) => x.handle === c.handle), p = db.products.find((x) => x.id === w?.productId) ?? db.products[0]; return <><Title sub="Mostrá cada regalo en tu directo. Agregá el enlace en OBS como fuente de navegador.">Alertas para OBS</Title><AlertEditor cfg={{ ...c.alert, color: tone(c.alert.color) }} sample={{ product: p.name, photo: p.photo }} /></>; }
