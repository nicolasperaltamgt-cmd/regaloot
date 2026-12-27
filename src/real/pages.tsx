import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AskForm } from "@/components/ask";
import { Toggle } from "@/components/admin";
import { CreatorCard } from "@/components/cards";
import { Title } from "@/components/chrome";
import { CopyLink } from "@/components/copy-link";
import { Faq } from "@/components/faq";
import { brand } from "@/config/brand";
import { Mascot } from "@/components/mascot";
import { Notices } from "@/components/notices";
import { Stats } from "@/components/chart";
import { CopyBtn, Empty } from "@/components/ui";
import { fresh, listed } from "@/domain/asks";
import { num } from "@/domain/finance";
import { day, publicCreator } from "@/domain/views";
import { creatorData } from "@/server/creator";
import { payOn } from "@/server/pay";
import { store } from "@/server/store";
import { realFaqs } from "./faqs";

export async function RealExplore({ q }: { q: string }) {
  const k = q.trim().toLowerCase().replace(/^@/, ""), cs = (await store.read()).creators.filter((c) => !c.suspended && !c.proof && `${c.name} ${c.handle} ${c.niche}`.toLowerCase().includes(k)).map(publicCreator);
  return <div className="wrap pb-24 pt-8"><h1 className="h2">Streamers en Regaloot</h1><p className="mt-3 text-lg text-muted">Acá aparecen los que ya se sumaron y verificaron su canal.</p>
    <form className="my-7 flex gap-3" role="search"><input name="q" aria-label="Buscar streamer" defaultValue={q} placeholder="Nombre o usuario" className="field flex-1" /><button className="btn btn-ink">Buscar</button></form>
    {cs.length ? <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">{cs.map((c) => <CreatorCard key={c.handle} c={c} />)}</div> : <Empty title={k ? "No está en Regaloot todavía" : "Todavía no hay streamers"}><p>Pedile que se sume y contale qué le regalarías.</p><Link href={`/pedir${/^[a-z0-9_]{3,25}$/.test(k) ? `?u=${k}` : ""}`} className="btn btn-main mt-5">Pedile a tu streamer</Link></Empty>}
    {cs.length > 0 && <section className="mt-16 max-w-2xl"><h2 className="h3 mb-4">¿No está tu streamer?</h2><AskForm /></section>}</div>;
}

export async function RealPanel() {
  const { c, db, notices } = await creatorData(), news = fresh(db, c.handle), list = listed(db, c.handle), all = db.asks.filter((a) => a.handle === c.handle && !a.hidden), fans = new Set(all.flatMap((a) => a.fans)).size;
  return <><Title sub="Así viene tu Regaloot." side={<CopyLink handle={c.handle} />}>Hola, {c.name}</Title>
    {c.proof && <section className="mb-5 rounded-[22px] border-2 border-brand-ink p-5 sm:p-7"><h2 className="h3">Verificá tu canal</h2><p className="mt-2 text-muted">Poné este código en la biografía de tu canal. Lo revisamos a mano y te avisamos acá.</p><div className="mt-4 flex flex-wrap items-center gap-4"><b className="font-display text-3xl" data-testid="codigo-canal">{c.proof}</b><CopyBtn text={c.proof}>Copiar código</CopyBtn></div><p className="hint mt-4">Mientras tanto ya podés armar tu lista, compartir tu enlace y recibir pedidos.</p></section>}
    {!c.pickup && <Link href="/panel/punto" className="mb-5 flex items-center gap-4 rounded-[22px] bg-surface p-5 text-lg font-semibold"><span className="flex-1">Elegí dónde retirar tus regalos</span><ArrowRight /></Link>}
    {news.length > 0 && <Link href="/panel/wishlist" className="mb-5 flex items-center gap-4 rounded-[22px] bg-brand p-5 text-lg font-semibold text-onbrand"><span className="flex-1">{news.length === 1 ? "Tenés un pedido nuevo" : `Tenés ${news.length} pedidos nuevos`}</span><ArrowRight /></Link>}
    <Stats items={[["Pedidos", num(all.filter((a) => a.fans.length).length), "Productos distintos"], ["Personas que pidieron", num(fans), "Contadas por navegador"], ["En tu lista", num(list.length)]]} />
    <div className="mt-5 grid gap-5 lg:grid-cols-2"><section className="panel"><h2 className="h3">Lo más pedido</h2>{all.some((a) => a.fans.length) ? <ol className="mt-3 divide-y">{[...all].filter((a) => a.fans.length).sort((a, b) => b.fans.length - a.fans.length).slice(0, 5).map((a) => <li key={a.id} className="flex justify-between gap-4 py-3"><span className="break-words">{a.item}</span><b>{a.fans.length}</b></li>)}</ol> : <p className="mt-3 text-muted">Todavía no hay pedidos. Compartí tu enlace en el directo.</p>}</section><Notices list={notices.map((n) => ({ ...n, day: day(n.at) }))} /></div></>;
}

export function RealHelp() {
  return <div className="wrap pb-24 pt-10"><h1 className="h1">¿En qué te ayudamos?</h1><section id="preguntas" className="pt-10"><Faq list={realFaqs(payOn)} /></section>
    {payOn && <section id="devoluciones" className="scroll-mt-20 pt-16"><h2 className="h2">Botón de arrepentimiento</h2><p className="mt-4 max-w-2xl text-lg text-muted">Abrí el enlace de seguimiento que guardaste al pagar y tocá «Me arrepentí» o «Pedir la devolución». Si lo perdiste, <Link href="/marcas#contacto" className="text-brand-ink underline">escribinos</Link> con el código del regalo o el número de operación de Mercado Pago.</p></section>}
    <section id="instalar" className="pt-16"><h2 className="h2">Instalar Regaloot</h2><div className="mt-7 grid gap-8 text-lg md:grid-cols-2"><div><h3 className="h3">En iPhone</h3><p className="mt-2 text-muted">Abrí el sitio en Safari, tocá Compartir y elegí «Agregar a inicio».</p></div><div><h3 className="h3">En Android</h3><p className="mt-2 text-muted">Abrí el sitio en Chrome, tocá el menú de tres puntos y elegí «Instalar app».</p></div></div></section>
    <p className="mt-16 text-muted">¿Necesitás otra cosa? <Link href="/marcas#contacto" className="text-brand-ink underline">Escribinos desde acá</Link>.</p></div>;
}

const UPDATED = "26 de diciembre de 2026";
type Block = [string, string[]];
const terms = (): Block[] => [
  payOn ? ["Compras y devoluciones", ["El fan paga el precio final por Mercado Pago. Regaloot compra el producto y lo manda a la sucursal que eligió el streamer.", "Podés arrepentirte desde el enlace de seguimiento. Antes de que compremos el producto, se devuelve el total en el momento. Después, el equipo revisa el pedido y te responde ahí mismo. Esto no limita los derechos que te da la ley de defensa del consumidor.", "Si no conseguimos el producto o el envío falla, devolvemos el total."]] : ["Qué se puede hacer hoy", ["Los fans proponen productos y los streamers arman su lista. No hay compras, cobros ni envíos."]],
  ["Cuentas", ["Para crear una cuenta hay que ser mayor de 18 años y dueño del canal."]],
  ["Conducta", ["No se aceptan insultos, enlaces ni datos de contacto en los pedidos. Podemos ocultar pedidos y suspender perfiles falsos.", "Regaloot no organiza encuentros entre fans y streamers."]],
];
const privacy = (): Block[] => [
  ["Quiénes somos", ["Regaloot fue fundada por Martín Gleiser y Santiago Cofman, en Argentina. Somos quienes decidimos cómo se usan los datos de esta página."]],
  ["Qué datos guardamos", ["De quien pide: el usuario del streamer, el producto y un número al azar, para no contar dos veces el mismo pedido. No pedimos nombre ni email.", "Del streamer: email, contraseña cifrada, perfil público, redes, fotos y lista.", "Del streamer que recibe regalos: la sucursal de correo y el nombre de quien retira.", "De quien escribe desde el formulario de marcas: los datos que completa.", "De quien paga: el nombre o apodo y el mensaje que escribe, y el número de pago de Mercado Pago. El resto de sus datos los trata Mercado Pago.", "No pedimos domicilio ni guardamos datos de tarjeta."]],
  ["Para qué los usamos", ["Para mostrar los perfiles y las listas, contar los pedidos, comprobar que el canal es del streamer, mandar los regalos y responder consultas. No los usamos para publicidad ni los vendemos."]],
  ["Dirección de internet", ["Usamos tu dirección de internet (IP) para frenar abusos. En nuestra base solo guardamos un código hecho a partir de ella. Los códigos viejos se borran cada tanto de forma automática.", "Las empresas que alojan la página pueden registrar la dirección completa y datos del navegador, según sus propias políticas."]],
  ["Quién los ve", ["El perfil, las redes y la lista del streamer son públicos. El email y la sucursal solo los ve el equipo de Regaloot, y cada consulta de la sucursal queda registrada.", "Para mandar el paquete, el correo recibe la sucursal y el nombre de quien retira."]],
  ["Dónde se guardan", ["La página funciona en Render y los datos se guardan en Supabase. Los pagos los procesa Mercado Pago.", "El servidor de la página está en Estados Unidos. Al usar Regaloot, tus datos pueden guardarse o procesarse fuera de Argentina."]],
  ["Cuánto tiempo", ["Cuenta, fotos y lista del streamer: hasta que borre la cuenta. Si alguien sube una foto y no termina de crear la cuenta, la foto se borra más adelante de forma automática.", "Pedidos de los fans: mientras exista la lista, o hasta que los borremos.", "Mensajes de marcas: mientras hagan falta para responder, o hasta que nos pidas que los borremos.", "Pagos: el tiempo que exijan las leyes."]],
  ["Tus derechos", ["Podés pedir ver tus datos, corregirlos, actualizarlos o borrarlos. Es gratis. Los pedidos para ver tus datos los respondemos dentro de los 10 días corridos, y los de corregir o borrar, dentro de los 5 días hábiles.", "El streamer puede borrar su cuenta desde «Perfil». Se borran su perfil, su lista, sus fotos y su email; de los regalos pagados queda el registro del cobro, sin su nombre.", "Si no te respondemos, podés hacer la denuncia ante la Agencia de Acceso a la Información Pública, que controla la ley 25.326 de datos personales."]],
  ["Menores de edad", ["Las cuentas son para mayores de 18 años. Si creés que un menor nos dejó sus datos, avisanos y los borramos."]],
  ["Cookies", ["Usamos una para tu sesión, que dura 7 días, otra para el modo claro u oscuro y otra para los pedidos, que duran un año. Ninguna es publicitaria."]],
  ["Cambios", ["Si cambiamos algo importante, lo vamos a avisar en esta página y vamos a actualizar la fecha de arriba."]],
];
const Blocks = ({ list }: { list: Block[] }) => list.map(([t, p]) => <section key={t} className="mt-9"><h3 className="h3">{t}</h3>{p.map((x) => <p key={x} className="mt-3 text-lg text-muted">{x}</p>)}</section>);
export function RealLegal() {
  return <article className="wrap max-w-[820px] pb-24 pt-10"><h1 className="h1">Términos y privacidad</h1><p className="mt-5 text-lg text-muted">Última actualización: {UPDATED}. Versión Beta. Regaloot es independiente y no está afiliado a Kick.</p>
    <nav aria-label="En esta página" className="mt-7 flex flex-wrap gap-2.5"><a href="#terminos" className="chip">Términos</a><a href="#privacidad" className="chip">Privacidad</a><a href="#contacto" className="chip">Contacto</a></nav>
    <section id="terminos" className="mt-14 scroll-mt-20"><h2 className="h2">Términos de uso</h2><Blocks list={terms()} /></section>
    <section id="privacidad" className="mt-16 scroll-mt-20 border-t pt-12"><h2 className="h2">Política de privacidad</h2><Blocks list={privacy()} /></section>
    <section id="contacto" className="mt-9 scroll-mt-20"><h3 className="h3">Contacto</h3><p className="mt-3 text-lg text-muted">Para consultas sobre tus datos o estos términos, {brand.contact ? <>escribinos a <a href={`mailto:${brand.contact}`} className="text-brand-ink underline">{brand.contact}</a>.</> : <><Link href="/marcas#contacto" className="text-brand-ink underline">escribinos desde el formulario</Link>.</>}</p></section></article>;
}

export async function RealAdmin() {
  const db = (await store.read()), n: [string, number, string][] = [["Contraseñas para restablecer", db.users.filter((x) => x.resetAsk).length, "usuarios"], ["Regalos para comprar o devolver", db.gifts.filter((g) => ["pagado", "devolviendo"].includes(g.state) || (!!g.asked && g.state !== "reembolsado")).length, "regalos"], ["Canales para verificar", db.creators.filter((c) => c.proof && !c.suspended).length, "usuarios"], ["Reportes de perfiles", db.reports.filter((r) => r.status === "abierto").length, "moderacion"], ["Solicitudes nuevas", db.leads.filter((l) => l.status === "nueva").length, "solicitudes"]];
  return <><Title sub="Todo lo que ves acá es real.">Resumen de Regaloot</Title><Stats items={[["Streamers", num(db.creators.length), `${num(db.creators.filter((c) => !c.proof).length)} verificados`], ["Pedidos", num(db.asks.filter((a) => a.fans.length).length), "Productos distintos"], ["Personas que pidieron", num(new Set(db.asks.flatMap((a) => a.fans)).size), "Contadas por navegador"]]} /><section className="panel mt-5"><h2 className="mb-3 text-lg">Pendiente</h2><ul className="divide-y">{n.map(([t, x, h]) => <li key={t}><Link href={`/admin/${h}`} className="flex min-h-14 items-center justify-between gap-4 hover:text-brand-ink"><span>{t}</span><b className="font-display text-2xl">{x}</b></Link></li>)}</ul></section></>;
}
export async function RealAsks() {
  const db = (await store.read()), by = new Map<string, { n: number; fans: Set<string> }>();
  for (const a of db.asks) if (a.fans.length && !a.hidden) { const x = by.get(a.handle) ?? { n: 0, fans: new Set() }; x.n++; a.fans.forEach((f) => x.fans.add(f)); by.set(a.handle, x); }
  const top = [...by].sort((a, b) => b[1].fans.size - a[1].fans.size).slice(0, 20), rows = db.asks.filter((a) => a.fans.length).sort((a, b) => b.at - a.at).slice(0, 100);
  return <><Title sub="Sirve para saber a qué streamers invitar y qué productos buscarle a una tienda.">Pedidos de los fans</Title>{rows.length ? <><h2 className="h3 mb-3">Streamers más pedidos</h2><ol className="mb-10 divide-y border-y">{top.map(([h, x]) => <li key={h} className="flex justify-between gap-4 py-3"><span>@{h} {!db.creators.some((c) => c.handle === h) && <span className="text-muted">todavía no está</span>}</span><span className="whitespace-nowrap">{x.fans.size === 1 ? "1 persona" : `${x.fans.size} personas`}</span></li>)}</ol><h2 className="h3 mb-3">Últimos pedidos</h2><ul className="divide-y border-y">{rows.map((a) => <li key={a.id} className="flex flex-wrap items-center gap-4 py-3"><span className="min-w-0 flex-1 basis-52"><b className="block break-words">{a.item}</b><span className="text-sm text-muted">Para @{a.handle}, {day(a.at)}, {a.fans.length === 1 ? "1 persona" : `${a.fans.length} personas`}</span></span><Toggle kind="pedido" id={a.id} label={`${a.hidden ? "Mostrar" : "Ocultar"} ${a.item}`}>{a.hidden ? "Mostrar" : "Ocultar"}</Toggle></li>)}</ul></> : <Empty title="Todavía no hay pedidos">Aparecen cuando alguien completa la página «Pedir».</Empty>}</>;
}
