import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CreatorCard } from "@/components/cards";
import { Faq } from "@/components/faq";
import { Gallery } from "@/components/gallery";
import { GiftRing } from "@/components/gift-ring";
import { Gibberish } from "@/components/gibberish";
import { LightRays } from "@/components/light-rays";
import { Orbit } from "@/components/orbit";
import { publicCreator } from "@/domain/views";
import { payOn } from "@/server/pay";
import { store } from "@/server/store";
import { realFaqs } from "./faqs";

/* eslint-disable @next/next/no-img-element */
/** Portada: una galería 3D con una sola frase por vez y, debajo, pocas secciones con letra grande. */
export async function Front() {
  const cs = (await store.read()).creators.filter((c) => !c.suspended && !c.proof).map(publicCreator);
  // Siempre en negro y amarillo, aunque la persona use el modo claro en el resto del sitio.
  return <div data-theme="dark" className="bg-bg text-ink">
    <Gallery steps={[
      <><h1 className="big">Sorprendé a tu <span className="text-[#ffd60a]">streamer favorito.</span></h1><p className="mt-5 text-lg font-medium md:mt-7 md:text-2xl">Regalos reales, sin revelar su dirección.</p></>,
      <p key="2" className="big">Vos decís qué le regalarías.</p>,
      <p key="3" className="big">Tu streamer elige.</p>,
      <p key="4" className="big">Nadie ve <span className="text-[#ffd60a]">su dirección.</span></p>,
    ]}>
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1"><Link href="/explorar" className="btn btn-main min-h-14 px-8 text-lg">Explorá creadores</Link><Link href="/crear" className="btn min-h-14 text-lg">Soy streamer<ArrowRight size={19} /></Link></div>
      {!payOn && <p className="mt-2 text-sm text-muted">Muy pronto vas a poder comprarlo acá.</p>}
    </Gallery>

    <section id="pedir" data-scene="y" className="overflow-hidden bg-bg py-[clamp(56px,7vw,96px)] text-center text-ink">
      <div className="wrap"><h2 className="big">¿Qué le regalarías?</h2><p className="mx-auto mt-5 max-w-[42ch] text-lg font-medium md:text-xl">Escribís el usuario de tu streamer y lo que le darías. {payOn ? "Pedir es gratis" : "Pedirlo es gratis"} y sin crear una cuenta.</p></div>
      <GiftRing />
      <Link href="/pedir" className="btn btn-main mt-6 min-h-14 px-8 text-lg">Pedile un regalo<ArrowRight size={19} /></Link>
    </section>

    <section id="streamers" data-scene="d" data-theme="dark" className="relative overflow-hidden bg-bg text-ink"><LightRays /><div className="wrap section relative grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="lg:order-last"><Orbit /></div>
      <div><h2 className="big">¿Sos streamer?</h2><p className="mt-5 max-w-[34ch] text-lg md:text-xl">Ves qué te quiere regalar tu chat, elegís y compartís tu lista con un solo enlace.</p><Link href="/crear" className="btn btn-main mt-8 min-h-14 px-8 text-lg">Creá tu Regaloot<ArrowRight size={19} /></Link><p className="mt-6 max-w-[40ch] text-sm text-muted">Para streamers de Kick, YouTube y Twitch. Regaloot es independiente de las tres.</p></div>
    </div></section>

    <section id="privacidad" data-scene="d" data-theme="dark" className="relative isolate flex min-h-[92svh] items-end overflow-hidden bg-bg text-ink">
      <img src="/img/etiqueta-1600.webp" alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover object-[60%_40%]" /><span className="absolute inset-0 -z-10 bg-[linear-gradient(#0a0a0a,transparent_22%,rgb(10_10_10/.35)_45%,#0a0a0a_92%)]" />
      <div className="wrap grid items-end gap-6 pb-14 md:grid-cols-[1fr_auto] md:pb-20"><div><Gibberish text="REGALOOT" className="-ml-[.2ch] mb-4 text-lg font-bold text-[#ffd60a] md:text-xl" /><h2 className="big">Nadie sabe dónde vivís.</h2></div>
        <div className="max-w-[36ch]"><p className="text-lg md:text-xl">No te pedimos la dirección de tu casa. Retirás en un punto que elegís vos y el fan no ve cuál es.</p><Link href="/ayuda" className="btn mt-3 !px-0 text-lg text-[#ffd60a]">Cómo te cuidamos<ArrowRight size={19} /></Link></div></div>
    </section>

    {cs.length > 0 && <section className="wrap section !pb-0"><h2 className="big mb-10">Ya están en Regaloot</h2><div className="grid grid-cols-2 gap-3.5 md:grid-cols-4 md:gap-5">{cs.slice(-8).reverse().map((c) => <CreatorCard key={c.handle} c={c} />)}</div></section>}
    <section id="preguntas" className="wrap section grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-16"><h2 className="big">Preguntas</h2><Faq list={realFaqs(payOn)} /></section>
  </div>;
}
