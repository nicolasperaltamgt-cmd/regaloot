"use client";
import Link from "next/link";
import { useState } from "react";
import { KeyRound, Mail } from "lucide-react";
import { askReset, makeReset, newPassword } from "@/server/actions";
import { CopyBtn, Modal, useAct } from "./ui";

/** Pedido desde el ingreso. Responde siempre lo mismo, exista o no la cuenta. */
export function Forgot() {
  const [open, set] = useState(false), [email, setE] = useState(""), [sent, setS] = useState(false), [act, busy] = useAct();
  return <><button type="button" className="mt-3 inline-flex min-h-11 items-center text-brand-ink underline" onClick={() => { setS(false); set(true); }}>Olvidé mi contraseña</button><Modal open={open} close={() => set(false)} title="Recuperar tu cuenta">{sent ? <p role="status">Si ese email tiene una cuenta, el equipo te va a escribir ahí con un enlace para elegir otra contraseña.</p> : <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); act(() => askReset({ email }), undefined, () => setS(true)); }}><div><label className="label" htmlFor="fe">Email de tu cuenta</label><input id="fe" type="email" required autoComplete="email" className="field" value={email} onChange={(e) => setE(e.target.value)} /></div><button className="btn btn-main" disabled={busy}>Pedir el enlace</button></form>}</Modal></>;
}
export function NewPassword({ token }: { token: string }) {
  const [password, setP] = useState(""), [done, setD] = useState(false), [act, busy] = useAct();
  if (done) return <><p role="status" className="mt-5 text-lg">Listo, ya cambiaste la contraseña. Cerramos las sesiones que estaban abiertas.</p><Link href="/ingresar" className="btn btn-main mt-6">Ingresar</Link></>;
  return <form className="mt-7 grid gap-5" onSubmit={(e) => { e.preventDefault(); act(() => newPassword({ token, password }), undefined, () => setD(true)); }}><div><label className="label" htmlFor="np">Contraseña nueva</label><input id="np" type="password" required minLength={8} maxLength={100} autoComplete="new-password" className="field" value={password} onChange={(e) => setP(e.target.value)} /><p className="hint mt-1.5">Al menos 8 caracteres.</p></div><button className="btn btn-main" disabled={busy}>Guardar contraseña</button></form>;
}
export function ResetLink({ id, name, email, asked }: { id: string; name: string; email: string; asked: boolean }) {
  const [url, set] = useState(""), [act, busy] = useAct();
  return <><button className={`btn btn-sm ${asked ? "btn-main" : "btn-line"}`} aria-label={`Enlace de contraseña para ${name}`} disabled={busy} onClick={() => act(() => makeReset({ id }), undefined, set)}><KeyRound size={18} />{asked ? "Pidió otra contraseña" : "Enlace de contraseña"}</button><Modal open={!!url} close={() => set("")} title="Enlace para cambiar la contraseña"><p className="text-muted">Mandalo solo a <b className="text-ink">{email}</b>. Sirve una vez y vence en 24 horas.</p><p className="mt-4 break-all rounded-2xl bg-raised p-4 text-sm" data-testid="enlace">{url}</p><div className="mt-5 grid gap-3"><CopyBtn text={url} className="btn btn-main">Copiar enlace</CopyBtn><a className="btn btn-line" href={`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Tu contraseña de Regaloot")}&body=${encodeURIComponent(`Hola, ${name}. Elegí tu contraseña nueva desde acá: ${url}\n\nEl enlace sirve una vez y vence en 24 horas. Si no lo pediste, ignorá este mensaje.`)}`}><Mail size={18} />Abrir en mi correo</a></div></Modal></>;
}
