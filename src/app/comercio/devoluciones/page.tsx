import { notFound } from "next/navigation";
import { demoMode } from "@/server/mode";
import { Title } from "@/components/chrome";
import { ClaimList } from "@/components/claims";
import { Empty } from "@/components/ui";
import { claimViews } from "@/server/claims";
import { merchantData } from "@/server/merchant";
export default async function P() { if (!demoMode) notFound(); const { db, m } = await merchantData(), list = claimViews(db, (o) => o.merchantId === m.id); return <><Title sub="Revisá el reclamo, aprobalo y confirmá cuando el producto vuelva a tu depósito.">Devoluciones</Title>{list.length ? <ClaimList list={list} manage /> : <Empty title="No tenés reclamos" />}</>; }
