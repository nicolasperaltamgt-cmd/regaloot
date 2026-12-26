"use client";
import { useState } from "react";
import { Building2, Check, Clock, LockKeyhole, Mail, Store } from "lucide-react";
import type { Point } from "@/domain/types";
const ICON = { Correo: Mail, Locker: LockKeyhole, Comercio: Store, "Centro logístico": Building2 };
export type PointView = Pick<Point, "id" | "name" | "kind" | "zone" | "hours" | "late" | "weekend" | "x" | "y">;
/** Mapa ilustrativo: la ciudad y los puntos son inventados. Se puede elegir desde el mapa o desde la lista. */
export function PointMap({ points, value, set }: { points: PointView[]; value: string | null; set: (id: string) => void }) {
  const [kind, setK] = useState(""), [late, setL] = useState(false), [wk, setW] = useState(false);
  const list = points.filter((p) => (!kind || p.kind === kind) && (!late || p.late) && (!wk || p.weekend));
  return (
    <div>
      <div className="row-scroll mb-4" role="group" aria-label="Filtros"><button type="button" className="chip" aria-pressed={!kind} onClick={() => setK("")}>Todos</button>{Object.keys(ICON).map((k) => <button type="button" key={k} className="chip" aria-pressed={kind === k} onClick={() => setK(kind === k ? "" : k)}>{k}</button>)}<button type="button" className="chip" aria-pressed={late} onClick={() => setL(!late)}>Abre de noche</button><button type="button" className="chip" aria-pressed={wk} onClick={() => setW(!wk)}>Fines de semana</button></div>
      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <div className="relative aspect-[4/3.4] overflow-hidden rounded-[26px] bg-surface lg:aspect-auto lg:min-h-[470px]">
          <svg viewBox="0 0 400 340" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden><path d="M0 0h400v340H0z" fill="var(--surface)" /><path d="M330 0c-14 60 22 92 8 150s30 110 18 190h44V0Z" fill="color-mix(in srgb, var(--brand) 26%, var(--surface))" /><path d="M42 178c40-22 74-8 78 22s-30 52-62 44-44-52-16-66ZM196 36c28-10 52 2 50 22s-30 26-50 20-22-34 0-42Z" fill="color-mix(in srgb, var(--ok) 20%, var(--surface))" /><g fill="none" stroke="var(--line)" strokeWidth="7" strokeLinecap="round"><path d="M-10 96C90 84 210 128 340 88M-10 262c110-26 220 12 356-22M92-10c-12 110 34 210 12 360M262-10c22 100-32 220 6 360" /></g><g fill="none" stroke="var(--line)" strokeWidth="2.500"><path d="M-10 40c120 14 220-8 346 8M-10 146c130-14 240 26 346-2M-10 206c140 14 220-22 350 6M-10 312c120-14 260 8 356-6M34-10c10 130-12 230 2 360M150-10c-8 120 18 230-4 360M206-10c12 120-14 230 8 360M308-10c-12 110 16 220 2 360" /></g></svg>
          {list.map((p) => { const I = ICON[p.kind], sel = value === p.id; return <button type="button" key={p.id} onClick={() => set(p.id)} aria-label={`${p.name}, ${p.kind}`} aria-pressed={sel} style={{ left: `${p.x}%`, top: `${p.y}%` }} className={`absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full rounded-br-md shadow-lg transition ${sel ? "z-10 scale-125 bg-brand text-onbrand" : "bg-ink text-bg hover:scale-110"}`}>{sel ? <Check size={21} /> : <I size={19} />}</button>; })}
          <span className="tag absolute bottom-3 left-3 bg-bg text-ink">Mapa ilustrativo, puntos ficticios</span>
        </div>
        <ul className="grid max-h-[470px] content-start gap-2 overflow-y-auto p-1" aria-label="Puntos disponibles">{list.map((p) => <li key={p.id}><button type="button" onClick={() => set(p.id)} aria-pressed={value === p.id} className="flex w-full items-center gap-4 rounded-2xl bg-surface p-4 text-left aria-pressed:bg-info-bg aria-pressed:ring-2 aria-pressed:ring-brand-ink"><span className="flex-1"><b>{p.name}</b><span className="block text-[15px] text-muted">{p.kind}, {p.zone}</span><span className="mt-0.5 flex items-center gap-1.5 text-[15px] text-muted"><Clock size={15} />{p.hours}</span></span>{value === p.id && <Check className="text-brand-ink" />}</button></li>)}{!list.length && <li className="p-4 text-muted">Ningún punto cumple esos filtros. Sacá alguno.</li>}</ul>
      </div>
    </div>
  );
}
