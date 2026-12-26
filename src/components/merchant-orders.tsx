"use client";
import { useState } from "react";
import { ars } from "@/domain/finance";
import type { MerchantOrder } from "@/domain/views";
import { advanceOrder } from "@/server/actions";
import { Act, Empty, Photo, StatusTag } from "./ui";
const T: [string, string[]][] = [["Para despachar", ["pagado", "preparando"]], ["Despachados", ["en_camino", "disponible", "retirado"]], ["Con problemas", ["incidencia", "devolucion", "reembolsado"]]];
export function MerchantOrders({ orders }: { orders: (MerchantOrder & { day: string })[] }) {
  const [t, set] = useState(0), [max, setMax] = useState(15), list = orders.filter((o) => T[t][1].includes(o.status));
  return <><div className="row-scroll mb-5" role="group" aria-label="Estado">{T.map(([n, s], i) => <button key={n} className="chip" aria-pressed={t === i} onClick={() => { set(i); setMax(15); }}>{n}<span className="opacity-65">{orders.filter((o) => s.includes(o.status)).length}</span></button>)}</div>{list.length ? <ul className="grid gap-3">{list.slice(0, max).map((o) => <li key={o.id} data-testid={`pedido-${o.code}`} className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[22px] bg-surface p-4"><span className="relative size-16 shrink-0 overflow-hidden rounded-2xl"><Photo p={o.photo} alt="" sizes="130px" /></span><div className="flex-1 basis-48"><b>{o.product}</b><p className="text-[15px] text-muted">{[o.code, o.variant, o.day].filter(Boolean).join(" / ")}</p></div><div className="tabular-nums"><b>{ars(o.price)}</b><p className="text-[15px] text-muted">Te queda {ars(o.net)}</p></div><StatusTag s={o.status} />{o.status === "pagado" && <Act run={() => advanceOrder({ id: o.id })} ok="Pedido en preparación.">Empezar a preparar</Act>}{o.status === "preparando" && <Act run={() => advanceOrder({ id: o.id })} ok="Pedido entregado al operador.">Marcar despachado</Act>}</li>)}</ul> : <Empty title="No hay pedidos acá" />}{list.length > max && <button className="btn btn-line mx-auto mt-6 flex" onClick={() => setMax(max + 15)}>Mostrar más</button>}</>;
}
