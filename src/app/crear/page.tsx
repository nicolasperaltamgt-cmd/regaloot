import type { Metadata } from "next";
import { Onboarding } from "@/components/onboarding";
import { publicPoint } from "@/domain/views";
import { demoMode } from "@/server/mode";
import { store } from "@/server/store";
export const metadata: Metadata = { title: "Creá tu Regaloot" };
export default async function P({ searchParams }: { searchParams: Promise<{ u?: string }> }) { const u = ((await searchParams).u ?? "").toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20), db = (await store.read()); return <Onboarding real={!demoMode} user={u} points={db.points.filter((p) => p.active).map(publicPoint)} products={db.products.filter((p) => p.active).map(({ id, name, cat, price, photo }) => ({ id, name, cat, price, photo }))} />; }
