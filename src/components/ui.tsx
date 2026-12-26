"use client";
import { Mascot } from "./mascot";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { AlertTriangle, Check, Copy, LoaderCircle, RotateCcw, Truck, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { src } from "@/config/photo";
import type { Status } from "@/domain/types";
import type { Result } from "@/server/actions";

/** Unsplash redimensiona en su CDN; los archivos propios se sirven tal cual. */
const photoLoader = ({ src: p, width }: { src: string; width: number }) => src(p, width);
export function Photo({ p, alt, sizes, className = "", priority }: { p: string; alt: string; sizes: string; className?: string; priority?: boolean }) {
  return <Image src={p} loader={photoLoader} alt={alt} fill sizes={sizes} priority={priority} unoptimized={p.startsWith("/api/")} className={`object-cover ${className}`} />;
}
export function Avatar({ p, name, size = 48, className = "" }: { p: string; name: string; size?: number; className?: string }) {
  return <span className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-raised ${className}`} style={{ width: size, height: size }}><Photo p={p} alt={`Foto de ${name}`} sizes={`${size * 2}px`} /></span>;
}

const toasts = new Set<(t: { text: string; bad?: boolean }) => void>();
export const toast = (text: string, bad?: boolean) => toasts.forEach((f) => f({ text, bad }));
export function Toaster() {
  const [t, set] = useState<{ text: string; bad?: boolean; k: number } | null>(null);
  useEffect(() => {
    let h: ReturnType<typeof setTimeout>;
    const f = (x: { text: string; bad?: boolean }) => { set({ ...x, k: Date.now() }); clearTimeout(h); h = setTimeout(() => set(null), 4500); };
    toasts.add(f); return () => { toasts.delete(f); clearTimeout(h); };
  }, []);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex justify-center px-4 md:bottom-8">
      <AnimatePresence>{t && (
        <motion.p key={t.k} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }} className="flex max-w-md items-center gap-3 rounded-2xl bg-ink px-5 py-3.5 font-semibold text-bg shadow-2xl">
          {t.bad ? <AlertTriangle size={19} className="shrink-0" /> : <Check size={19} className="shrink-0" />}{t.text}
        </motion.p>)}
      </AnimatePresence>
    </div>
  );
}

/** Ejecuta una acción del servidor, avisa el resultado y refresca los datos. */
export function useAct() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const act = <T,>(p: () => Promise<Result<T>>, ok?: string, then?: (d: T) => void) => start(async () => {
    try {
      const r = await p();
      if (!r.ok) return toast(r.error, true);
      if (ok) toast(ok);
      then?.(r.data); router.refresh();
    } catch { toast("No hay conexión con el servidor. Probá de nuevo.", true); }
  });
  return [act, pending] as const;
}
export function Act<T>({ run, ok, then, children, className = "btn btn-main btn-sm", confirm, label, disabled }: { run: () => Promise<Result<T>>; ok?: string; then?: (d: T) => void; children: React.ReactNode; className?: string; confirm?: string; label?: string; disabled?: boolean }) {
  const [act, busy] = useAct();
  const [ask, setAsk] = useState(false);
  return (
    <>
      <button type="button" aria-label={label} aria-busy={busy} disabled={busy || disabled} className={className} onClick={() => (confirm ? setAsk(true) : act(run, ok, then))}>{busy ? <LoaderCircle size={18} className="animate-spin" /> : null}{children}</button>
      {confirm && <Modal open={ask} close={() => setAsk(false)} title="¿Confirmás?"><p className="text-muted">{confirm}</p><div className="mt-6 flex gap-3"><button className="btn btn-line flex-1" onClick={() => setAsk(false)}>Volver</button><button className="btn btn-main flex-1" onClick={() => { setAsk(false); act(run, ok, then); }}>Sí, confirmar</button></div></Modal>}
    </>
  );
}

export function Modal({ open, close, title, children }: { open: boolean; close: () => void; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} onClose={close} aria-label={title} onClick={(e) => e.target === ref.current && close()}>
      {open && <div className="p-6"><div className="mb-5 flex items-start justify-between gap-4"><h2 className="h3 pt-2">{title}</h2><button className="icon-btn -mr-2" aria-label="Cerrar" onClick={close}><X /></button></div>{children}</div>}
    </dialog>
  );
}

const TONE: Record<Status, [string, string]> = {
  iniciado: ["Iniciado", "bg-raised text-muted"], pagado: ["Pago confirmado", "bg-info-bg text-brand-ink"], preparando: ["Preparando", "bg-info-bg text-brand-ink"], en_camino: ["En camino", "bg-info-bg text-brand-ink"],
  disponible: ["Para retirar", "bg-warn-bg text-warn"], retirado: ["Retirado", "bg-ok-bg text-ok"], incidencia: ["Incidencia", "bg-bad-bg text-bad"], devolucion: ["En devolución", "bg-bad-bg text-bad"], reembolsado: ["Reembolsado", "bg-raised text-muted"],
};
export function StatusTag({ s }: { s: Status }) {
  const I = s === "incidencia" ? AlertTriangle : s === "devolucion" || s === "reembolsado" ? RotateCcw : s === "retirado" ? Check : s === "en_camino" ? Truck : null;
  return <span className={`tag ${TONE[s][1]}`}>{I && <I size={14} />}{TONE[s][0]}</span>;
}
export function CopyBtn({ text, children = "Copiar", className = "btn btn-line btn-sm" }: { text: string; children?: React.ReactNode; className?: string }) {
  const [done, set] = useState(false);
  return <button type="button" className={className} onClick={async () => { try { await navigator.clipboard.writeText(text); set(true); setTimeout(() => set(false), 1800); } catch { toast("No pudimos copiar. Mantené apretado el texto para copiarlo.", true); } }}>{done ? <Check size={18} /> : <Copy size={18} />}{done ? "Copiado" : children}</button>;
}
export function Switch({ on, set, children }: { on: boolean; set: (v: boolean) => void; children: React.ReactNode }) {
  return <label className="flex min-h-12 items-center justify-between gap-4"><span>{children}</span><input type="checkbox" role="switch" className="peer sr-only" checked={on} onChange={(e) => set(e.target.checked)} /><span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full bg-line transition after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:transition peer-checked:bg-brand peer-checked:after:translate-x-5 peer-focus-visible:outline-3 peer-focus-visible:outline-brand-ink" /></label>;
}
export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return <div className="panel py-10 text-center"><Mascot size={150} className="mx-auto mb-3" /><p className="font-display text-xl font-bold">{title}</p><div className="mx-auto mt-2 max-w-md text-muted">{children}</div></div>;
}

/** Achica y recodifica en el navegador (elimina metadatos como la ubicación) y sube. */
export async function upload(file: File, max: number, priv = false): Promise<string> {
  const img = await createImageBitmap(file).catch(() => { throw new Error("No pudimos leer esa imagen. Usá JPG, PNG o WebP."); });
  const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.8));
  const res = await fetch(`/api/media${priv ? "?privada=1" : ""}`, { method: "POST", body: blob });
  const j = await res.json();
  if (!res.ok) throw new Error(j.error);
  return j.src;
}
export function UploadBtn({ max, priv, done, children, className = "btn btn-line btn-sm" }: { max: number; priv?: boolean; done: (src: string) => void; children: React.ReactNode; className?: string }) {
  const [busy, set] = useState(false);
  return (
    <label className={`${className} relative has-focus-visible:outline-3 has-focus-visible:outline-brand-ink`}>{busy && <LoaderCircle size={18} className="animate-spin" />}{children}
      <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; set(true); try { done(await upload(f, max, priv)); } catch (x) { toast((x as Error).message, true); } set(false); }} />
    </label>
  );
}
