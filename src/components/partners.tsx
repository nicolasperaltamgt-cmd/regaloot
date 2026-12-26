"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, MapPin, Plus, RotateCcw, Truck } from "lucide-react";
import { TAX } from "@/domain/partners";
import { addProduct, applyPartner, deliveryData, launchCheck, reviewPartner, revokeGift, shipGift } from "@/server/actions";
import { Act, CopyBtn, Modal, toast, useAct } from "./ui";

export function PartnerForm() {
  const [d, set] = useState({ name: "", legalName: "", cuit: "", taxStatus: "monotributo", email: "", password: "", phone: "", about: "", shipping: "", returns: "", terms: false }), [act, busy] = useAct(), router = useRouter(), up = (p: Partial<typeof d>) => set({ ...d, ...p });
  const field = (k: "name" | "legalName" | "cuit" | "email" | "password" | "phone", label: string, type = "text", auto = "off") => <div><label className="label" htmlFor={`pa-${k}`}>{label}</label><input id={`pa-${k}`} type={type} required autoComplete={auto} minLength={k === "password" ? 10 : 2} maxLength={100} className="field" value={d[k]} onChange={(e) => up({ [k]: e.target.value })} /></div>;
  const area = (k: "about" | "shipping" | "returns", label: string) => <div><label className="label" htmlFor={`pa-${k}`}>{label}</label><textarea id={`pa-${k}`} required minLength={10} maxLength={300} rows={3} className="field" value={d[k]} onChange={(e) => up({ [k]: e.target.value })} /></div>;
  return <form className="panel grid gap-5 sm:p-8" onSubmit={(e) => { e.preventDefault(); act(() => applyPartner(d), "Recibimos tu solicitud.", (to) => router.push(to)); }}>
    <div className="grid gap-5 sm:grid-cols-2">{field("name", "Nombre del comercio", "text", "organization")}{field("legalName", "Razón social o titular")}{field("cuit", "CUIT")}
      <div><label className="label" htmlFor="pa-tax">Condición fiscal</label><select id="pa-tax" className="field" value={d.taxStatus} onChange={(e) => up({ taxStatus: e.target.value })}>{Object.entries(TAX).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
      {field("email", "Email", "email", "email")}{field("password", "Contraseña (10 caracteres o más)", "password", "new-password")}{field("phone", "Teléfono o WhatsApp", "tel", "tel")}</div>
    {area("about", "¿Qué vendés?")}{area("shipping", "¿Cómo enviás? (correo, plazos, zonas)")}{area("returns", "Condiciones de cambio y devolución")}
    <label className="flex gap-3"><input type="checkbox" required className="mt-1 size-5 shrink-0 accent-brand" checked={d.terms} onChange={(e) => up({ terms: e.target.checked })} /><span>Represento a este comercio y acepto las <a href="/legales#comercios" target="_blank" className="text-brand-ink underline">condiciones para comercios</a>. Los datos se revisan antes de aprobar.</span></label>
    <button className="btn btn-main min-h-14 text-lg" disabled={busy}>Pedir el alta</button></form>;
}
export function MerchantSale({ g }: { g: { id: string; item: string; state: string; track: string; code: string } }) {
  const [track, setT] = useState(""), [data, setD] = useState(""), [open, set] = useState(false), [act, busy] = useAct();
  return <div className="flex w-full flex-wrap gap-2">
    {["pagado", "comprado"].includes(g.state) && <button className="btn btn-line btn-sm" disabled={busy} onClick={() => act(() => deliveryData({ id: g.id }), undefined, setD)}><MapPin size={18} />Ver datos de entrega</button>}
    {g.state === "pagado" && <Act run={() => shipGift({ id: g.id, to: "comprado", track: "" })} ok="Marcado en preparación."><Check size={18} />Lo estoy preparando</Act>}
    {g.state === "comprado" && <button className="btn btn-main btn-sm" onClick={() => set(true)}><Truck size={18} />Ya lo envié</button>}
    {data && <p className="w-full rounded-2xl bg-info-bg p-4 font-medium" role="status">{data} <CopyBtn text={data} /><span className="hint mt-1 block">Usalo solo para este envío. La consulta quedó registrada.</span></p>}
    <Modal open={open} close={() => set(false)} title={`Envío ${g.code}`}><form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); act(() => shipGift({ id: g.id, to: "enviado", track }), "Le avisamos al streamer.", () => { set(false); setD(""); }); }}><div><label className="label" htmlFor={`tr-${g.id}`}>Número de seguimiento</label><input id={`tr-${g.id}`} required maxLength={60} className="field" value={track} onChange={(e) => setT(e.target.value)} /></div><button className="btn btn-main" disabled={busy}>Confirmar envío</button></form></Modal></div>;
}
export function ReviewPartner({ m }: { m: { id: string; name: string; status: string; commission: number } }) {
  const [pct, set] = useState(String(m.commission));
  const act = (status: "aprobado" | "rechazado" | "suspendido", text: string, main?: boolean) => <Act className={`btn btn-sm ${main ? "btn-main" : "btn-line"}`} run={() => reviewPartner({ id: m.id, status, commission: Number(pct) })} ok="Guardado." confirm={`${text} ${m.name}, comisión ${pct} %.`} label={`${text} ${m.name}`}>{text}</Act>;
  return <div className="flex flex-wrap items-end gap-2"><label className="text-sm">Comisión %<input aria-label={`Comisión de ${m.name}`} type="number" min={0} max={30} step="0.5" className="field !min-h-11 w-24" value={pct} onChange={(e) => set(e.target.value)} /></label>{act("aprobado", m.status === "aprobado" ? "Guardar" : "Aprobar", true)}{m.status === "pendiente" && act("rechazado", "Rechazar")}{m.status === "aprobado" && act("suspendido", "Suspender")}</div>;
}
export function CheckRow({ c }: { c: { id: string; label: string; ok: boolean; note: string } }) {
  const [note, set] = useState(""), [act, busy] = useAct();
  return <li className="grid gap-2 py-4"><div className="flex flex-wrap items-center justify-between gap-3"><b>{c.label}</b><span className={`tag ${c.ok ? "bg-ok-bg text-ok" : "bg-warn-bg text-warn"}`}>{c.ok ? "Confirmado" : "Pendiente"}</span></div>
    {c.ok ? <><p className="text-muted">{c.note}</p><button className="btn btn-line btn-sm justify-self-start" disabled={busy} onClick={() => act(() => launchCheck({ id: c.id, done: false, note: "Retirado por el equipo" }), "Retirado.")}>Retirar</button></>
      : <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); act(() => launchCheck({ id: c.id, done: true, note }), "Guardado.", () => set("")); }}><input aria-label={`Respaldo: ${c.label}`} required minLength={10} maxLength={200} placeholder="Respaldo: quién, cuándo, dónde está el comprobante" className="field min-w-0 flex-1 basis-60" value={note} onChange={(e) => set(e.target.value)} /><button className="btn btn-main btn-sm" disabled={busy}>Confirmar</button></form>}</li>;
}
export const AddProduct = ({ id, name }: { id: string; name: string }) => <Act run={() => addProduct({ id })} ok="Está en tu lista." label={`Agregar a mi lista: ${name}`}><Plus size={18} />Agregar a mi lista</Act>;
export function RevokeForm() {
  const [code, setC] = useState(""), [operation, setO] = useState(""), [done, setD] = useState(""), [busy, setB] = useState(false), router = useRouter();
  if (done) return <div className="panel grid gap-3" role="status"><p className="h3">Recibimos tu arrepentimiento</p><p className="text-lg">Código de trámite: <b>{done}</b>. Guardalo.</p><p className="text-muted">Si el producto todavía no se había preparado, ya pedimos la devolución a Mercado Pago. Si no, te respondemos por la página de seguimiento.</p></div>;
  return <form className="panel grid gap-5" onSubmit={async (e) => { e.preventDefault(); setB(true); const r = await revokeGift({ code, operation }).catch(() => null); setB(false); if (!r) return toast("No hay conexión. Probá de nuevo.", true); if (!r.ok) return toast(r.error, true); setD(r.data); router.refresh(); }}>
    <div><label className="label" htmlFor="rv-c">Código del regalo</label><input id="rv-c" required placeholder="RG000000" maxLength={8} className="field" value={code} onChange={(e) => setC(e.target.value.toUpperCase())} /></div>
    <div><label className="label" htmlFor="rv-o">Número de operación de Mercado Pago</label><input id="rv-o" required inputMode="numeric" maxLength={30} className="field" value={operation} onChange={(e) => setO(e.target.value)} /><p className="hint mt-1.5">Está en el comprobante que te envió Mercado Pago.</p></div>
    <button className="btn btn-main" disabled={busy}><RotateCcw size={18} />Me arrepiento de la compra</button></form>;
}
