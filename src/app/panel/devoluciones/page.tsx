import { demoOnly } from "@/server/mode";
import Link from "next/link";
import { Title } from "@/components/chrome";
import { ClaimList } from "@/components/claims";
import { Empty } from "@/components/ui";
import { claimViews } from "@/server/claims";
import { creatorData } from "@/server/creator";
export default async function P() { demoOnly(); const { c, db } = await creatorData(), list = claimViews(db, (o) => o.handle === c.handle); return <><Title sub="El producto vuelve al comercio por el operador logístico. No tenés que recibir a nadie." side={<Link href="/panel/regalos" className="btn btn-line btn-sm">Iniciar un reclamo</Link>}>Devoluciones</Title>{list.length ? <ClaimList list={list} /> : <Empty title="No tenés reclamos">Si algo llega mal, abrí el reclamo desde el regalo.</Empty>}</>; }
