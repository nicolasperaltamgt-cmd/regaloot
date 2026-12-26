import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewPassword } from "@/components/reset";
import { demoMode } from "@/server/mode";
export const metadata: Metadata = { title: "Contraseña nueva", robots: { index: false, follow: false }, referrer: "no-referrer" };
export default async function P({ params }: { params: Promise<{ token: string }> }) { const { token } = await params; if (demoMode || !/^[\w-]{43}$/.test(token)) notFound(); return <div className="wrap max-w-[560px] pb-24 pt-12"><h1 className="h2">Elegí una contraseña nueva</h1><NewPassword token={token} /></div>; }
