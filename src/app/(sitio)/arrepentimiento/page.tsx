import type { Metadata } from "next";
import { RevokeForm } from "@/components/partners";
export const metadata: Metadata = { title: "Botón de arrepentimiento" };
export default function P() { return <div className="wrap max-w-[640px] pb-24 pt-10"><h1 className="h2">Botón de arrepentimiento</h1><p className="my-5 text-lg text-muted">Podés arrepentirte de tu compra dentro de los 10 días. No hace falta tener cuenta.</p><RevokeForm /></div>; }
