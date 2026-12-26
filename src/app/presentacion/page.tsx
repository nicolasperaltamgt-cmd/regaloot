import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Deck } from "@/components/deck";
import { demoMode } from "@/server/auth";
export const metadata: Metadata = { title: "Presentación guiada", description: "Recorré Regaloot completo sin crear una cuenta." };
export default async function P({ searchParams }: { searchParams: Promise<{ para?: string }> }) { if (!demoMode) notFound(); const s = (await searchParams).para === "sponsors"; return <Deck key={String(s)} sponsors={s} />; }
