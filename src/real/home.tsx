import Link from "next/link";
import { ArrowRight, Check, Gift, ShieldCheck, Video, Zap } from "lucide-react";
import { CreatorCard } from "@/components/cards";
import { Faq } from "@/components/faq";
import { HeroScene } from "@/components/hero-scene";
import { Photo } from "@/components/ui";
import { publicCreator } from "@/domain/views";
import { payOn } from "@/server/pay";
import { store } from "@/server/store";
import { AskHero } from "./ask-hero";
import { realFaqs } from "./faqs";
export async function RealHome() {
  const cs = (await store.read()).creators.filter((c) => !c.suspended && !c.proof).map(publicCreator);
  return <>
    <section data-theme="dark" className="bleed relative overflow-hidden bg-bg text-ink"><div className="relative h-[clamp(330px,56svh,540px)] overflow-hidden lg:hidden"><Photo p="/img/apertura" alt="Un streamer abre sorprendido una caja de regalo verde con auriculares adentro" sizes="100vw" priority className="zoom -scale-x-100 object-[70%_20%]" /><span className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(10_11_10/.8),transparent_26%,transparent_52%,var(--bg)_97%)]" /></div>
      <div className="wrap relative grid gap-9 pb-9 max-lg:-mt-14 lg:min-h-[620px] lg:grid-cols-2 lg:items-center lg:gap-10 lg:py-10"><div className="relative z-10">
      <p className="mb-6 hidden items-center gap-2.5 lg:inline-flex rounded-full border px-4 py-2 font-semibold"><Video size={20} className="text-brand-ink" />Para streamers de Kick</p>
      <h1 className="in font-extrabold !leading-[.98] text-[clamp(2.5rem,12.4vw,4.4rem)] lg:!leading-[1.1] lg:text-[clamp(2.05rem,4.45vw,3.55rem)]"><span className="block">Tu comunidad <span className="max-lg:block">te banca.</span></span><span className="block"><span className="text-brand-ink">Tu privacidad,</span> <span className="max-lg:block">también.</span></span></h1>
      <p className="in mt-4 max-w-lg text-[17px] leading-snug text-muted [animation-delay:.08s] lg:mt-7 lg:text-xl lg:leading-normal">Los fans dicen qué le regalarían a su streamer. El streamer arma su lista sin dar su dirección.</p>
      <div className="in mt-6 flex flex-wrap gap-2.5 [animation-delay:.16s] lg:mt-8 lg:flex-col lg:gap-3 xl:flex-row"><Link href="/pedir" className="btn btn-main min-h-14 flex-1 whitespace-nowrap px-3 text-[16px] max-[359px]:basis-full lg:flex-none lg:px-6 lg:text-lg"><Gift size={20} className="shrink-0 max-[389px]:hidden" />Pedile a tu streamer</Link><Link href="/crear" className="btn btn-line min-h-14 whitespace-nowrap px-3.5 text-[16px] max-[359px]:basis-full lg:px-6 lg:text-lg">Soy streamer<ArrowRight size={20} className="max-lg:hidden" /></Link></div>
      <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[15px] lg:mt-6 lg:gap-x-6 lg:text-base"><span className="flex items-center gap-2"><ShieldCheck size={21} className="text-brand-ink" />Nunca pedimos la dirección</span><span className="flex items-center gap-2"><Zap size={21} className="text-brand-ink" />Gratis</span></p></div><div className="hidden lg:block"><HeroScene /></div></div></section>
    <AskHero known={cs.map(({ handle, name }) => ({ handle, name }))} />
    {cs.length > 0 && <section className="wrap section"><h2 className="h2 mb-7">Ya están en Regaloot</h2><div className="grid grid-cols-2 gap-3.5 md:grid-cols-4 md:gap-5">{cs.slice(-8).reverse().map((c) => <CreatorCard key={c.handle} c={c} />)}</div></section>}
    <section id="como-funciona" className="wrap section"><h2 className="h2">Cómo funciona hoy</h2><ol tabIndex={0} aria-label="Pasos" className="row-scroll mt-6 md:mx-0 md:mt-9 md:grid md:grid-cols-3 md:gap-5 md:px-0">{([["corazon", "El fan pide", "Escribe el usuario del streamer y el producto. No necesita cuenta."], ["moneda", "El streamer elige", "Ve los pedidos en su panel y suma a su lista los que quiere."], ["escudo", ...(payOn ? ["Se lo regalás", "Pagás con Mercado Pago. Lo compramos y lo retira sin que nadie sepa dónde."] : ["Se abren las compras", "Es el próximo paso. Por ahora no se cobra nada."])]] as const).map(([p, t, d]) => <li key={t} className="w-[78vw] max-w-[320px] shrink-0 snap-center overflow-hidden rounded-[28px] bg-surface md:w-auto md:max-w-none"><div className="relative aspect-[5/4] bg-[#041003]"><Photo p={`/img/${p}`} alt="" sizes="(max-width: 768px) 78vw, 400px" /></div><div className="p-5 pb-6 md:p-7"><h3 className="h3">{t}</h3><p className="mt-2 text-muted">{d}</p></div></li>)}</ol></section>
    <section className="wrap pb-[clamp(56px,8vw,112px)]"><div data-theme="dark" className="grid items-center overflow-hidden rounded-[30px] border-2 border-brand bg-[#041003] text-ink shadow-[0_0_44px_-10px_var(--brand)] md:grid-cols-[1fr_1fr]"><div className="p-6 pt-2 md:p-12"><h2 className="font-display text-[clamp(2.4rem,11vw,3.4rem)] font-extrabold leading-none">¿Sos streamer?</h2><ul className="my-6 grid gap-3.5 text-[17px] leading-snug md:my-7 md:text-lg">{["Creás tu perfil y tu lista", "Compartís tu enlace en el directo", "Ves qué te quiere regalar tu comunidad", "Verificamos que el canal sea tuyo"].map((x) => <li key={x} className="flex gap-3"><Check className="mt-0.5 shrink-0 text-brand-ink" size={22} />{x}</li>)}</ul><Link href="/crear" className="btn btn-main min-h-14 text-lg max-md:w-full">Creá tu Regaloot<ArrowRight size={19} /></Link></div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/cierre-mascota.webp" alt="" loading="lazy" className="order-first h-auto w-full [mask-image:linear-gradient(to_bottom,#000_76%,transparent)] md:order-none md:self-end md:[mask-image:linear-gradient(to_right,transparent,#000_16%)]" /></div></section>
    <section className="wrap grid gap-8 pb-[clamp(56px,8vw,112px)] lg:grid-cols-[.7fr_1.3fr]"><h2 className="h2">Preguntas frecuentes</h2><Faq list={realFaqs(payOn)} /></section>
  </>;
}
