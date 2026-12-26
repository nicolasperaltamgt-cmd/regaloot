import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RealGift } from "@/real/gifts";
import { demoMode } from "@/server/mode";
export const metadata: Metadata = { title: "Seguimiento de tu regalo", robots: { index: false, follow: false }, referrer: "no-referrer" };
export default async function P({ params }: { params: Promise<{ token: string }> }) { const { token } = await params; if (demoMode || !/^[\w-]{32}$/.test(token)) notFound(); return <RealGift token={token} />; }
