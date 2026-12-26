"use client";
import { useState } from "react";
import { EyeOff, House, ShieldCheck, UsersRound } from "lucide-react";
import { setPoint } from "@/server/actions";
import { PointMap, type PointView } from "./point-map";
import { Act } from "./ui";
export function PointPicker({ points, current, pending }: { points: PointView[]; current: string | null; pending: number }) {
  const [v, set] = useState(current), p = points.find((x) => x.id === v), same = v === current;
  return <><PointMap points={points} value={v} set={set} /><div className="sticky bottom-20 z-20 mt-5 flex flex-wrap items-center gap-4 rounded-[22px] border bg-raised p-4 sm:px-6 lg:bottom-5"><p className="flex-1 basis-52">{p ? <><b>{p.name}</b><span className="block text-[15px] text-muted">{same ? "Es tu punto actual" : pending ? `Tus ${pending} pedidos en curso siguen en el punto anterior` : "Se usa desde el próximo regalo"}</span></> : "Elegí un punto en el mapa o en la lista."}</p><Act disabled={!p || same} run={() => setPoint({ id: v! })} ok="Listo. Los próximos regalos van a este punto." className="btn btn-main w-full sm:w-auto">Elegir punto de retiro seguro</Act></div>
    <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{([[House, "No te pedimos tu casa", "Ningún formulario de Regaloot tiene un campo para el domicilio."], [EyeOff, "Nadie sabe cuál elegiste", "No aparece en tu perfil, en alertas ni en el seguimiento."], [UsersRound, "Sin encuentros", "Regaloot no coordina reuniones entre fans y creadores."], [ShieldCheck, "El acceso queda registrado", "Si el equipo necesita consultarlo, tiene que dar un motivo."]] as const).map(([I, t, d]) => <li key={t}><I className="text-brand-ink" /><b className="mt-2 block">{t}</b><p className="text-[15px] text-muted">{d}</p></li>)}</ul></>;
}
