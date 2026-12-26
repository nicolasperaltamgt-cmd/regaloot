import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Checkout } from "@/components/checkout";
import { quote } from "@/domain/engine";
import { brandOf, publicProfile } from "@/domain/views";
import { RealCheckout } from "@/real/gifts";
import { demoMode } from "@/server/mode";
import { store } from "@/server/store";
export const metadata: Metadata = { title: "Hacer un regalo", robots: { index: false } };
export default async function P({ params }: { params: Promise<{ handle: string; id: string }> }) {
  const { handle, id } = await params;
  if (!demoMode) return <RealCheckout handle={handle} id={id} />;
  const db = (await store.read()), pr = publicProfile(db, handle), w = pr?.wishes.find((x) => x.productId === id), p = db.products.find((x) => x.id === id);
  if (!pr || !w || !p) notFound();
  const q = quote(db, handle, id), m = db.merchants.find((x) => x.id === p.merchantId)!;
  return <Checkout creator={pr.creator} costs={q.costs} brandName={q.campaign ? brandOf(db, q.campaign.sponsorId) : null} blocked={w.left < 1 ? "Alguien ya envió este regalo." : !w.stock ? "Este producto se quedó sin stock." : !pr.canReceive ? "Todavía no puede recibir regalos." : null}
    product={{ id: p.id, name: p.name, photo: p.photo, desc: p.desc, variants: p.variants, merchant: m.name }} note={w.note} />;
}
