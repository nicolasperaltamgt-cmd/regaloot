"use client";
import { useState } from "react";
import { Check } from "lucide-react";
import { sendLead } from "@/server/actions";
import { Switch, useAct } from "./ui";
const KINDS = ["Marca", "Comercio", "Operador logístico", "Inversor", "Creador"];
export function LeadForm({ real }: { real?: boolean }) {
  const [d, set] = useState({ company: "", name: "", email: "", kind: "Marca", message: "", founder: true }), [done, setDone] = useState(false), [act, busy] = useAct(), up = (p: Partial<typeof d>) => set({ ...d, ...p });
  if (done) return <div className="panel grid min-h-80 content-center justify-items-start gap-3" role="status"><Check size={40} className="text-ok" /><p className="h3 font-display font-bold">Recibimos tu solicitud</p><p className="text-muted">{real ? "La vamos a leer y te respondemos al email que dejaste." : "En esta demostración queda guardada en el panel de administración. No se envía ningún email."}</p><button className="btn btn-line btn-sm mt-2" onClick={() => { setDone(false); up({ message: "" }); }}>Enviar otra</button></div>;
  return <form className="panel grid gap-5" onSubmit={(e) => { e.preventDefault(); act(() => sendLead(d), undefined, () => setDone(true)); }}>
    <fieldset><legend className="label">Soy</legend><div className="flex flex-wrap gap-2">{KINDS.map((k) => <label key={k} className="chip !bg-raised has-checked:!bg-ink"><input type="radio" name="tipo" className="sr-only" checked={d.kind === k} onChange={() => up({ kind: k })} />{k}</label>)}</div></fieldset>
    <div className="grid gap-5 sm:grid-cols-2"><div><label className="label" htmlFor="lc">Empresa o proyecto</label><input id="lc" required minLength={2} maxLength={80} autoComplete="organization" className="field" value={d.company} onChange={(e) => up({ company: e.target.value })} /></div><div><label className="label" htmlFor="ln">Tu nombre</label><input id="ln" required minLength={2} maxLength={60} autoComplete="name" className="field" value={d.name} onChange={(e) => up({ name: e.target.value })} /></div></div>
    <div><label className="label" htmlFor="lm">Email de trabajo</label><input id="lm" type="email" required className="field" autoComplete="email" value={d.email} onChange={(e) => up({ email: e.target.value })} /></div>
    <div><label className="label" htmlFor="lx">¿Qué te gustaría hacer? <span className="font-normal text-muted">(opcional)</span></label><textarea id="lx" rows={3} maxLength={800} className="field" value={d.message} onChange={(e) => up({ message: e.target.value })} /></div>
    <Switch on={d.founder} set={(founder) => up({ founder })}>Quiero auspiciar</Switch>
    <button className="btn btn-main min-h-14 text-lg" disabled={busy}>Enviar</button></form>;
}
/** Contacto de la página legal: pide lo mínimo para poder responder. Llega al panel, en Solicitudes. */
export function DataForm() {
  const [d, set] = useState({ name: "", email: "", message: "" }), [done, setDone] = useState(false), [act, busy] = useAct();
  if (done) return <div className="panel mt-6" role="status"><p className="h3 font-display font-bold">Recibimos tu mensaje</p><p className="mt-2 text-muted">Te respondemos al email que dejaste.</p></div>;
  return <form className="panel mt-6 grid gap-5" onSubmit={(e) => { e.preventDefault(); act(() => sendLead({ ...d, company: "Consulta legal", kind: "Datos personales", founder: false }), undefined, () => setDone(true)); }}>
    <div className="grid gap-5 sm:grid-cols-2"><div><label className="label" htmlFor="dn">Tu nombre</label><input id="dn" required minLength={2} maxLength={60} autoComplete="name" className="field" value={d.name} onChange={(e) => set({ ...d, name: e.target.value })} /></div>
      <div><label className="label" htmlFor="de">Tu email</label><input id="de" type="email" required autoComplete="email" className="field" value={d.email} onChange={(e) => set({ ...d, email: e.target.value })} /></div></div>
    <div><label className="label" htmlFor="dm">¿Qué necesitás?</label><textarea id="dm" required minLength={5} rows={4} maxLength={800} placeholder="Por ejemplo: quiero saber qué datos míos tienen, o que los borren." className="field" value={d.message} onChange={(e) => set({ ...d, message: e.target.value })} /></div>
    <button className="btn btn-main min-h-14 text-lg" disabled={busy}>Enviar</button></form>;
}
