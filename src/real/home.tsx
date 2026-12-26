import Link from "next/link";
import { ArrowRight, Check, Gift, ListChecks, Search, ShieldCheck, Video, Zap } from "lucide-react";
import { CreatorCard } from "@/components/cards";
import { Faq } from "@/components/faq";
import { HeroScene } from "@/components/hero-scene";
import { Mascot } from "@/components/mascot";
import { publicCreator } from "@/domain/views";
import { payMode } from "@/server/pay";
import { store } from "@/server/store";
import { AskHero } from "./ask-hero";
import { realFaqs } from "./faqs";
export async function RealHome() {
  const payOn = (await payMode()) !== "off";
  const cs = (await store.read()).creators.filter((c) => !c.suspended && !c.proof).map(publicCreator);
  return <>
    <section data-theme="dark" className="relative overflow-hidden bg-bg text-ink"><div className="wrap relative grid gap-9 pb-10 pt-8 lg:min-h-[620px] lg:grid-cols-2 lg:items-center lg:gap-10 lg:py-10"><div className="relative z-10">
      <p className="mb-6 inline-flex items-center gap-2.5 rounded-full border px-4 py-2 font-semibold"><Video size={20} className="text-brand-ink" />Para streamers de Kick</p>
      <h1 className="font-extrabold !leading-[1.1] text-[clamp(2.05rem,4.45vw,3.55rem)]"><span className="block">Tu comunidad te banca.</span><span className="block"><span className="text-brand-ink">Tu privacidad,</span> también.</span></h1>
      <p className="mt-7 max-w-lg text-lg text-muted lg:text-xl">Los fans dicen qué le regalarían a su streamer. El streamer arma su lista sin dar su dirección.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row"><Link href="/pedir" className="btn btn-main min-h-14 whitespace-nowrap px-6 text-lg"><Gift size={21} />Pedile a tu streamer</Link><Link href="/crear" className="btn btn-line min-h-14 whitespace-nowrap px-6 text-lg">Soy streamer<ArrowRight size={20} /></Link></div>
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2"><span className="flex items-center gap-2"><ShieldCheck size={21} className="text-brand-ink" />Nunca pedimos la dirección</span><span className="flex items-center gap-2"><Zap size={21} className="text-brand-ink" />Gratis</span></p></div><HeroScene /></div></section>
    <AskHero known={cs.map(({ handle, name }) => ({ handle, name }))} />
    {cs.length > 0 && <section className="wrap section"><h2 className="h2 mb-7">Ya están en Regaloot</h2><div className="grid grid-cols-2 gap-3.5 md:grid-cols-4 md:gap-5">{cs.slice(-8).reverse().map((c) => <CreatorCard key={c.handle} c={c} />)}</div></section>}
    <section id="como-funciona" className="wrap section"><h2 className="h2">Cómo funciona hoy</h2><ol className="mt-9 grid gap-8 md:grid-cols-3">{([[Search, "El fan pide", "Escribe el usuario del streamer y el producto. No necesita cuenta."], [ListChecks, "El streamer elige", "Ve los pedidos en su panel y suma a su lista los que quiere."], [Gift, ...(payOn ? ["Se lo regalás", "Pagás con Mercado Pago. Se envía a una sucursal y nadie ve cuál."] : ["Se abren las compras", "Es el próximo paso. Por ahora no se cobra nada."])]] as const).map(([I, t, d]) => <li key={t}><span className="grid size-16 place-items-center rounded-2xl bg-info-bg text-brand-ink"><I size={30} /></span><h3 className="h3 mt-5">{t}</h3><p className="mt-2 text-muted">{d}</p></li>)}</ol></section>
    <section className="wrap pb-[clamp(56px,8vw,112px)]"><div className="grid items-center gap-8 rounded-[30px] bg-surface p-7 md:grid-cols-[1fr_auto] md:p-12"><div><h2 className="h2">¿Sos streamer?</h2><ul className="my-7 grid gap-4 text-lg">{["Creás tu perfil y tu lista", "Compartís tu enlace en el directo", "Ves qué te quiere regalar tu comunidad", "Verificamos que el canal sea tuyo"].map((x) => <li key={x} className="flex gap-3"><Check className="mt-0.5 shrink-0 text-brand-ink" size={22} />{x}</li>)}</ul><Link href="/crear" className="btn btn-main">Creá tu Regaloot<ArrowRight size={19} /></Link></div><Mascot size={280} className="mx-auto max-md:!h-[190px] max-md:!w-auto" /></div></section>
    <section className="wrap grid gap-8 pb-[clamp(56px,8vw,112px)] lg:grid-cols-[.7fr_1.3fr]"><h2 className="h2">Preguntas frecuentes</h2><Faq list={realFaqs(payOn)} /></section>
  </>;
}
