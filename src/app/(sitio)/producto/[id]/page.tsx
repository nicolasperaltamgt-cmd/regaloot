import Link from "next/link";
import { notFound } from "next/navigation";
import { RotateCcw, Store, Truck } from "lucide-react";
import { Avatar, Photo } from "@/components/ui";
import { WishToggle } from "@/components/wish-toggle";
import { ars } from "@/domain/finance";
import { me } from "@/server/auth";
import { store } from "@/server/store";
type Q = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Q) { const { id } = await params; return { title: (await store.read()).products.find((p) => p.id === id)?.name ?? "Producto" }; }
export default async function P({ params }: Q) {
  const { id } = await params, db = (await store.read()), p = db.products.find((x) => x.id === id && x.active);
  if (!p) notFound();
  const u = await me(), m = db.merchants.find((x) => x.id === p.merchantId)!;
  const who = db.wishes.filter((w) => w.productId === id && w.got < w.max).flatMap((w) => db.creators.filter((c) => c.handle === w.handle && !c.suspended));
  return (
    <div className="wrap grid gap-8 pb-24 pt-6 md:grid-cols-2 md:gap-14">
      <div className="relative aspect-square overflow-hidden rounded-[30px] bg-surface md:sticky md:top-24 md:self-start"><Photo p={p.photo} alt={p.name} sizes="(max-width: 768px) 95vw, 600px" priority /></div>
      <div className="md:pt-6"><p className="text-muted">{p.cat}</p><h1 className="h2 mt-1">{p.name}</h1><p className="mt-4 font-display text-3xl font-bold">{ars(p.price)}</p><p className="mt-5 text-lg text-muted">{p.desc}</p>
        {p.variants.length > 0 && <p className="mt-5"><b>Variantes:</b> {p.variants.join(", ")}</p>}<p className="mt-2"><b>Disponibilidad:</b> {p.stock > 5 ? "en stock" : p.stock ? "últimas unidades" : "sin stock"}</p>
        {u?.role === "creador" && <div className="mt-6"><WishToggle id={p.id} has={db.wishes.some((w) => w.handle === u.ref && w.productId === p.id)} /></div>}
        <h2 className="h3 mt-10">¿A quién se lo regalás?</h2>
        {who.length ? <ul className="mt-4 grid gap-2">{who.map((c) => <li key={c.handle}><Link href={`/${c.handle}/regalar/${p.id}`} className="flex items-center gap-4 rounded-2xl bg-surface p-3 pr-5 hover:bg-raised"><Avatar p={c.avatar} name={c.name} size={54} /><span className="flex-1"><b className="block">{c.name}</b><span className="text-muted">@{c.handle}</span></span><span className="font-semibold text-brand-ink">Regalar</span></Link></li>)}</ul> : <p className="mt-3 text-muted">Por ahora ningún creador lo tiene pendiente en su lista.</p>}
        <ul className="mt-10 grid gap-5 border-t pt-8">{[[Store, `Vendido por ${m.name}`, m.about], [Truck, "Envío a un punto de retiro", "Tarifa única para todo el país, así el costo no revela la zona."], [RotateCcw, "Devoluciones", "Si llega dañado o equivocado, vuelve al comercio y se cambia o reembolsa."]].map(([I, t, d]) => { const Ic = I as typeof Store; return <li key={t as string} className="flex gap-4"><Ic className="mt-0.5 shrink-0 text-brand-ink" /><div><b>{t as string}</b><p className="text-muted">{d as string}</p></div></li>; })}</ul>
      </div>
    </div>
  );
}
