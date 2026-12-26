import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Login } from "@/components/login";
import { demoMode, home, me } from "@/server/auth";
export const metadata: Metadata = { title: "Ingresar" };
export default async function P({ searchParams }: { searchParams: Promise<{ rol?: string }> }) { const u = await me(); if (u) redirect(home[u.role]); return <Login demo={demoMode} rol={(await searchParams).rol} />; }
