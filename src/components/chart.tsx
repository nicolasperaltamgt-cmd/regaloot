"use client";
import { useState } from "react";
import { ars, compact, num } from "@/domain/finance";

type Pt = { label: string; value: number };
const F = { ars, num };
/** Columnas de una serie, con detalle al pasar o enfocar y tabla equivalente. */
export function Columns({ title, data, fmt = "num", note }: { title: string; data: Pt[]; fmt?: keyof typeof F; note?: string }) {
  const [hot, set] = useState<number | null>(null);
  const top = Math.max(...data.map((d) => d.value), 1), i = hot ?? data.length - 1, f = F[fmt];
  const mag = 10 ** Math.floor(Math.log10(top)), max = Math.ceil(top / mag * 2) / 2 * mag;
  return (
    <figure className="panel">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-semibold">{title}</span><span className="text-sm text-muted">{note ?? "Datos de demostración"}</span></figcaption>
      <p className="mt-2 font-display text-3xl font-bold" aria-live="polite">{f(data[i].value)}<span className="ml-2.5 font-sans text-sm font-normal text-muted">semana al {data[i].label}</span></p>
      <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
        <div aria-hidden className="flex h-44 flex-col justify-between text-right text-[13px] leading-none text-muted"><span>{compact(max)}</span><span>{compact(max / 2)}</span><span>0</span></div>
        <div className="relative h-44 bg-[linear-gradient(var(--line),var(--line)),linear-gradient(var(--line),var(--line)),linear-gradient(var(--line),var(--line))] bg-[length:100%_1px] bg-[position:0_0,0_50%,0_100%] bg-no-repeat" onMouseLeave={() => set(null)}>
          <div className="flex h-full">{data.map((d, n) => <button key={n} type="button" aria-label={`Semana al ${d.label}: ${f(d.value)}`} onMouseEnter={() => set(n)} onFocus={() => set(n)} onBlur={() => set(null)} onClick={() => set(n)} className="flex h-full flex-1 items-end justify-center"><span className="w-full max-w-6 rounded-t bg-brand transition-opacity" style={{ height: `${(d.value / max) * 100}%`, opacity: hot === null || hot === n ? 1 : 0.4 }} /></button>)}</div>
        </div>
        <span /><div aria-hidden className="mt-2 flex text-center text-[13px] text-muted">{data.map((d, n) => <span key={n} className={`flex-1 whitespace-nowrap ${n % 2 === data.length % 2 ? "invisible sm:visible" : ""}`}>{d.label}</span>)}</div>
      </div>
      <details className="mt-3 text-sm"><summary className="inline-block py-2 text-muted underline">Ver tabla</summary><table className="tbl"><thead><tr><th>Semana al</th><th className="n">Valor</th></tr></thead><tbody>{data.map((d, n) => <tr key={n}><td>{d.label}</td><td className="n">{f(d.value)}</td></tr>)}</tbody></table></details>
    </figure>
  );
}
export function Bars({ title, data, fmt = "num", note }: { title: string; data: Pt[]; fmt?: keyof typeof F; note?: string }) {
  const top = Math.max(...data.map((d) => d.value), 1);
  return <figure className="panel"><figcaption className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-semibold">{title}</span><span className="text-sm text-muted">{note ?? "Datos de demostración"}</span></figcaption><ul className="grid gap-3.5">{data.map((d) => <li key={d.label} title={`${d.label}: ${F[fmt](d.value)}`}><div className="mb-1.5 flex justify-between gap-3 text-[15px]"><span className="truncate">{d.label}</span><span className="font-semibold tabular-nums">{F[fmt](d.value)}</span></div><div className="h-2.5"><div className="h-full rounded-r bg-brand" style={{ width: `${Math.max(1, (d.value / top) * 100)}%` }} /></div></li>)}</ul>{!data.length && <p className="text-muted">Todavía no hay datos.</p>}</figure>;
}
export function Stats({ items }: { items: [label: string, value: string, hint?: string][] }) {
  return <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-line lg:grid-cols-4">{items.map(([l, v, h]) => <div key={l} className="flex flex-col bg-surface p-5 last:odd:col-span-2 lg:last:odd:col-span-1"><dt className="text-[15px] text-muted">{l}</dt><dd className="mt-1.5 font-display text-[clamp(1.35rem,2.6vw,2rem)] font-bold leading-tight">{v}</dd>{h && <dd className="mt-1 text-sm text-muted">{h}</dd>}</div>)}</dl>;
}
