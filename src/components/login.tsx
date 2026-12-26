"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, BarChart3, Gift, ShieldCheck, Store } from "lucide-react";
import { enterDemo, login } from "@/server/actions";
import { Forgot } from "./reset";
import { useAct } from "./ui";
const ROLES = [["u-lunavera", "creador", "Creador", "Luna Vera, streamer ficticia", Gift], ["u-comercio", "comercio", "Comercio", "Tienda Respawn, gaming y setup", Store], ["u-sponsor", "sponsor", "Sponsor", "Brío, marca ficticia de equipo gamer", BarChart3], ["u-admin", "admin", "Administración", "Equipo fundador de Regaloot", ShieldCheck]] as const;
export function Login({ demo, rol }: { demo: boolean; rol?: string }) {
  const [email, setE] = useState(""), [password, setP] = useState(""), [act, busy] = useAct(), router = useRouter(), go = (to: string) => router.push(to);
  return (
    <div className="wrap grid max-w-[1040px] gap-12 pb-24 pt-10 md:grid-cols-2 md:pt-16">
      <div><h1 className="h2">Ingresá a tu cuenta</h1><form className="mt-7 grid gap-5" onSubmit={(e) => { e.preventDefault(); act(() => login({ email, password }), undefined, go); }}><div><label className="label" htmlFor="le">Email</label><input id="le" type="email" required autoComplete="email" className="field" value={email} onChange={(e) => setE(e.target.value)} /></div><div><label className="label" htmlFor="lp">Contraseña</label><input id="lp" type="password" required autoComplete="current-password" className="field" value={password} onChange={(e) => setP(e.target.value)} /></div><button className="btn btn-main" disabled={busy}>Ingresar</button></form>{!demo && <Forgot />}<p className="mt-5 text-muted">¿Todavía no tenés cuenta? <Link href="/crear" className="text-brand-ink underline">Creá tu Regaloot</Link></p></div>
      {demo && <div className="panel self-start"><h2 className="h3">Cuentas de demostración</h2><p className="mt-1.5 text-muted">Entrá con un toque, sin contraseña.</p><div className="mt-5 grid gap-2">{ROLES.map(([id, r, t, d, I]) => <button key={id} disabled={busy} onClick={() => act(() => enterDemo(id), undefined, go)} className={`flex items-center gap-4 rounded-2xl bg-raised p-4 text-left transition hover:brightness-110 ${rol === r ? "ring-2 ring-brand-ink" : ""}`}><I className="text-brand-ink" /><span className="flex-1"><b className="block">{t}</b><span className="text-[15px] text-muted">{d}</span></span><ArrowRight size={19} className="text-muted" /></button>)}</div></div>}
    </div>
  );
}
