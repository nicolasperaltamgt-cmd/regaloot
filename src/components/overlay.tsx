"use client";
import { AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { AlertCfg } from "@/domain/types";
import { AlertCard, type AlertItem } from "./alert-card";
/** Fuente de navegador para OBS: fondo transparente, consulta cada 2 segundos y muestra de a una. */
export function Overlay({ k, bg }: { k: string; bg: boolean }) {
  const [now, setNow] = useState<{ a: AlertItem; cfg: Omit<AlertCfg, "key"> } | null>(null), [bad, setBad] = useState(false), queue = useRef<{ a: AlertItem; cfg: Omit<AlertCfg, "key"> }[]>([]), busy = useRef(false);
  useEffect(() => {
    let since = 0, stop = false; const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (f: () => void, ms: number) => { const t = setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); };
    document.body.style.background = bg ? "#23232c" : "transparent"; document.documentElement.style.background = bg ? "" : "transparent";
    const show = () => { const n = queue.current.shift(); if (!n || busy.current) { if (n) queue.current.unshift(n); return; } busy.current = true; setNow(n); later(() => { setNow(null); later(() => { busy.current = false; show(); }, 700); }, n.cfg.seconds * 1000); };
    const poll = async () => {
      try { const r = await fetch(`/api/alertas/${k}${since ? `?desde=${since}` : ""}`, { cache: "no-store" }); setBad(r.status === 404); if (r.ok) { const j = await r.json(); since = j.items.length ? Math.max(...j.items.map((x: { at: number }) => x.at)) : since || j.now; queue.current.push(...j.items.map((a: AlertItem) => ({ a, cfg: j.config }))); show(); } } catch { /* se reintenta */ }
      if (!stop) later(poll, 2000);
    };
    void poll();
    return () => { stop = true; busy.current = false; timers.forEach(clearTimeout); document.body.style.background = ""; document.documentElement.style.background = ""; };
  }, [k, bg]);
  return <main id="contenido" className={`flex h-dvh overflow-hidden ${now?.cfg.style === "banda" ? "items-end" : "items-center justify-center p-6"}`}><AnimatePresence>{now && <AlertCard key={now.a.id} a={now.a} cfg={now.cfg} />}</AnimatePresence>{bg && !now && <p className="text-white">{bad ? "Este enlace venció. Copiá el nuevo desde tu panel." : "Esperando regalos. Probá la alerta desde tu panel."}</p>}</main>;
}
