"use client";
import Link from "next/link";
import { readNotices } from "@/server/actions";
import { Act } from "./ui";
export function Notices({ list }: { list: { id: string; text: string; href: string; read: boolean; day: string }[] }) {
  return <section className="panel"><div className="flex items-center justify-between gap-3"><h2 className="h3">Notificaciones</h2>{list.some((n) => !n.read) && <Act run={() => readNotices()} className="min-h-11 text-[15px] text-brand-ink underline">Marcar leídas</Act>}</div>{list.length ? <ul className="mt-2 divide-y">{list.slice(0, 5).map((n) => <li key={n.id}><Link href={n.href} className="flex gap-3 py-3"><span className={`mt-2 size-2.5 shrink-0 rounded-full ${n.read ? "bg-line" : "bg-brand"}`}><span className="sr-only">{n.read ? "" : "Sin leer: "}</span></span><span>{n.text}<span className="block text-sm text-muted">{n.day}</span></span></Link></li>)}</ul> : <p className="mt-3 text-muted">No tenés novedades.</p>}</section>;
}
