"use client";
import { useState } from "react";
import type { CreatorOrder } from "@/domain/views";
import { showMessage } from "@/server/actions";
import { Act, Empty, Photo } from "./ui";
export function Messages({ list }: { list: CreatorOrder[] }) {
  const [rev, set] = useState(false), show = list.filter((o) => (rev ? o.hidden : !o.hidden));
  return <><div className="mb-6 flex gap-2" role="group" aria-label="Filtro"><button className="chip" aria-pressed={!rev} onClick={() => set(false)}>Visibles</button><button className="chip" aria-pressed={rev} onClick={() => set(true)}>Ocultos ({list.filter((o) => o.hidden).length})</button></div>{show.length ? <ul className="columns-1 gap-4 md:columns-2">{show.map((o) => <li key={o.id} className="mb-4 flex break-inside-avoid gap-4 rounded-[22px] bg-surface p-5"><span className="relative size-14 shrink-0 overflow-hidden rounded-2xl"><Photo p={o.photo} alt="" sizes="120px" /></span><div className="flex-1"><p className="text-lg leading-snug">{o.message}</p><p className="mt-1 text-[15px] text-muted">{o.from}, con {o.product}</p>{o.hidden && o.flagged && <p className="mt-1 text-[15px] text-warn">{o.flagged}</p>}<Act run={() => showMessage({ id: o.id })} className="min-h-11 text-[15px] text-brand-ink underline">{o.hidden ? "Mostrar igual" : "Ocultar"}</Act></div></li>)}</ul> : <Empty title={rev ? "No hay mensajes ocultos" : "Todavía no hay mensajes"} />}</>;
}
