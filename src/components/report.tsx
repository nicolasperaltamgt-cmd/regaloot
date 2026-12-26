"use client";
import { useState } from "react";
import { report } from "@/server/actions";
import { Modal, useAct } from "./ui";
export function ReportBtn({ handle }: { handle: string }) {
  const [open, set] = useState(false), [reason, setR] = useState(""), [act, busy] = useAct();
  return <><button className="min-h-11 text-sm text-muted underline" onClick={() => set(true)}>Reportar este perfil</button><Modal open={open} close={() => set(false)} title="Reportar perfil"><form onSubmit={(e) => { e.preventDefault(); act(() => report({ handle, reason }), "Gracias. Nuestro equipo lo va a revisar.", () => { set(false); setR(""); }); }}><label className="label" htmlFor="motivo">¿Qué pasó?</label><textarea id="motivo" required minLength={5} maxLength={300} rows={4} className="field" value={reason} onChange={(e) => setR(e.target.value)} /><button className="btn btn-main mt-4 w-full" disabled={busy}>Enviar reporte</button></form></Modal></>;
}
