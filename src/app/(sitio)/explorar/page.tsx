import type { Metadata } from "next";
import { Explore } from "@/components/explore";
import { publicCreator } from "@/domain/views";
import { demoMode } from "@/server/mode";
import { RealExplore } from "@/real/pages";
import { store } from "@/server/store";
export const metadata: Metadata = { title: "Explorar creadores y regalos" };
export default async function P({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams, db = (await store.read());
  if (!demoMode) return <RealExplore q={(q.q ?? "").slice(0, 40)} />;
  return <Explore key={JSON.stringify(q)} init={{ q: q.q ?? "", ver: q.ver === "regalos" ? "regalos" : "creadores", cat: q.cat ?? "", red: q.red ?? "" }} creators={db.creators.filter((c) => !c.suspended).map(publicCreator)}
    products={db.products.filter((p) => p.active).map((p) => ({ id: p.id, name: p.name, cat: p.cat, price: p.price, photo: p.photo, merchant: db.merchants.find((m) => m.id === p.merchantId)!.name, stock: p.stock }))} />;
}
