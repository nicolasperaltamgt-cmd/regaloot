import type { Metadata } from "next";
import Link from "next/link";
import { demoMode } from "@/server/mode";
import { RealHelp } from "@/real/pages";
import { Faq } from "@/components/faq";
import { Mascot } from "@/components/mascot";
export const metadata: Metadata = { title: "Ayuda" };
const cases = [["Producto dañado o equivocado", "El creador, desde su panel", "Cambio o reembolso"], ["Regalo rechazado antes del despacho", "El creador, desde su panel", "Reembolso al comprador"], ["Cancelación antes del despacho", "El comprador, desde el seguimiento", "Reembolso al comprador"], ["Cambio de producto", "El creador, desde su panel", "Reemplazo"], ["Nadie lo retira a tiempo", "Regaloot, al vencer la guarda", "Vuelve al comercio y se reembolsa"]];
export default function P() {
  if (!demoMode) return <RealHelp />;
  return <div className="wrap pb-24 pt-10">
    <div className="grid items-center gap-8 md:grid-cols-[1fr_260px]"><div><h1 className="h1">¿En qué te ayudamos?</h1><div className="mt-7 flex flex-wrap gap-2.5">{[["#preguntas", "Preguntas frecuentes"], ["#devoluciones", "Devoluciones"], ["#seguimiento", "Seguir un pedido"], ["#instalar", "Instalar la app"]].map(([h, t]) => <a key={h} href={h} className="chip">{t}</a>)}</div></div><Mascot size={260} className="hidden md:block" /></div>
    <section id="preguntas" className="pt-16"><h2 className="h2 mb-6">Preguntas frecuentes</h2><Faq /></section>
    <section id="devoluciones" className="pt-20"><h2 className="h2">Cambios, devoluciones y reembolsos</h2><p className="mt-4 max-w-2xl text-lg text-muted">El reclamo siempre pasa por Regaloot. Comprador y creador no intercambian datos, y el paquete viaja entre el punto y el comercio.</p><div className="mt-7 overflow-x-auto rounded-[22px] bg-surface p-5" tabIndex={0} role="region" aria-label="Casos de devolución"><table className="tbl min-w-[620px]"><thead><tr><th>Qué pasó</th><th>Quién lo inicia</th><th>Cómo se resuelve</th></tr></thead><tbody>{cases.map((r) => <tr key={r[0]}>{r.map((x, i) => <td key={i} className={i ? "" : "font-semibold"}>{x}</td>)}</tr>)}</tbody></table></div><p className="hint mt-3">En la demo los reembolsos son simulados. Plazos y condiciones finales dependen de la revisión legal previa al lanzamiento.</p></section>
    <section id="seguimiento" className="pt-20"><h2 className="h2">Seguir un pedido</h2><p className="mt-4 max-w-2xl text-lg text-muted">Al confirmar la compra te damos un enlace privado. Guardalo: desde ahí ves el estado y podés cancelar antes del despacho. Nunca vas a ver dónde se retira.</p></section>
    <section id="instalar" className="pt-20"><h2 className="h2">Instalar Regaloot</h2><div className="mt-7 grid gap-8 text-lg md:grid-cols-2"><div><h3 className="h3">En iPhone</h3><p className="mt-2 text-muted">Abrí el sitio en Safari, tocá Compartir y elegí «Agregar a inicio».</p></div><div><h3 className="h3">En Android</h3><p className="mt-2 text-muted">Abrí el sitio en Chrome, tocá el menú de tres puntos y elegí «Instalar app».</p></div></div></section>
    <p className="mt-20 text-muted">¿Tenés un comercio o una marca? <Link href="/marcas#contacto" className="text-brand-ink underline">Escribinos desde acá</Link>.</p>
  </div>;
}
