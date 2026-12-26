import type { Metadata } from "next";
import { Overlay } from "@/components/overlay";
export const metadata: Metadata = { title: "Alertas", robots: { index: false, follow: false }, referrer: "no-referrer" };
export default async function P({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ fondo?: string }> }) { return <Overlay k={(await params).key} bg={(await searchParams).fondo === "1"} />; }
