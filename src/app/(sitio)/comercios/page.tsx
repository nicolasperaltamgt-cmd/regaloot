import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PartnerForm } from "@/components/partners";
import { DEFAULT_COMMISSION } from "@/domain/partners";
import { demoMode, home, me } from "@/server/auth";
export const metadata: Metadata = { title: "Regaloot Partners", description: "Vendé a las comunidades de streaming. El comprador nunca conoce el domicilio de quien recibe." };
const how = [["Vos vendés", "Cargás producto, precio, stock y costo de envío."], ["El dinero es tuyo", "Cada venta entra a tu cuenta de Mercado Pago. Regaloot solo descuenta su comisión en la misma operación."], ["Vos enviás", "A una sucursal de correo que eligió el streamer. El comprador no la ve."], ["Sin costo fijo ni exclusividad", `Comisión propuesta: ${DEFAULT_COMMISSION} % del producto, sin contar el envío. Se confirma antes de publicar.`]];
export default async function P() {
  if (demoMode) redirect("/marcas");
  const u = await me(); if (u?.role === "comercio") redirect(home.comercio);
  return <div className="wrap grid gap-12 pb-24 pt-10 lg:grid-cols-[.8fr_1.2fr]"><div><h1 className="h1">Regaloot Partners</h1><p className="mt-5 text-lg text-muted">Estamos buscando los primeros comercios para un piloto.</p><ol className="mt-8 grid gap-6">{how.map(([t, d], i) => <li key={t} className="flex gap-4"><span className="font-display text-3xl font-bold leading-none text-brand-ink">{i + 1}</span><span><b className="text-lg">{t}</b><span className="block text-muted">{d}</span></span></li>)}</ol></div><PartnerForm /></div>;
}
