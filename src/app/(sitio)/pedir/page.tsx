import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AskHero } from "@/real/ask-hero";
import { demoMode } from "@/server/mode";
import { store } from "@/server/store";
export const metadata: Metadata = { title: "Pedile a tu streamer", description: "Decile qué le regalarías, aunque todavía no esté en Regaloot." };
export default async function P({ searchParams }: { searchParams: Promise<{ u?: string }> }) {
  if (demoMode) notFound();
  const u = ((await searchParams).u ?? "").slice(0, 26), known = (await store.read()).creators.filter((c) => !c.suspended && !c.proof).map(({ handle, name }) => ({ handle, name }));
  return <AskHero main init={u} known={known} />;
}
