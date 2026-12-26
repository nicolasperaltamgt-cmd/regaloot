import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Catalog, REAL_CATS } from "@/real/partners";
import { demoMode } from "@/server/mode";
export const metadata: Metadata = { title: "Catálogo" };
export default async function P({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  if (demoMode) redirect("/explorar?ver=regalos");
  const c = (await searchParams).cat ?? "";
  return <Catalog cat={(REAL_CATS as readonly string[]).includes(c) ? c : ""} />;
}
