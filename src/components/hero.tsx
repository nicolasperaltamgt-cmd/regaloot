"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Gift, MonitorPlay, Pause, Play, ShieldCheck } from "lucide-react";
import { HeroWaves } from "./hero-waves";
import { HeroLogo } from "./logo";

const FACTS = [[Gift, "Pedir es gratis"], [ShieldCheck, "Dirección protegida"], [MonitorPlay, "Kick, YouTube y Twitch"]] as const;
/* eslint-disable @next/next/no-img-element */
const Layer = ({ name }: { name: string }) => <img src={`/img/escena-${name}-1600.webp`} srcSet={`/img/escena-${name}-800.webp 800w, /img/escena-${name}-1600.webp 1600w`} sizes="(min-width: 640px) 50vw, 100vw" width={1600} height={1360} alt="" className={`hero-${name}`} />;
/** Portada: el logo y el slogan, junto a una lista de regalos con productos, sobre ondas en movimiento. */
export function Hero({ note }: { note?: string }) {
  const [stop, setStop] = useState(false);
  return <section data-scene="d" data-theme="dark" className="hero" data-stop={stop || undefined}>
    <HeroWaves paused={stop} />
    <div className="hero-in">
      <div className="hero-text">
        <HeroLogo />
        <h1 className="hero-h font-display"><span>Regalos para tu streamer,</span> <span className="text-[#ffd60a]">sin saber su dirección.</span></h1>
        <div className="hero-go"><Link href="/pedir" className="btn btn-main min-h-14 px-5 text-base sm:px-7 sm:text-lg">Pedile a tu streamer</Link><Link href="/crear" className="btn min-h-14 px-2 text-base sm:px-5 sm:text-lg">Soy streamer<ArrowRight size={19} /></Link></div>
        {note && <p className="hero-note sm:hidden">{note}</p>}
      </div>
      <div aria-hidden className="hero-art"><Layer name="lista" /><Layer name="regalos" /></div>
    </div>
    <ul className="hero-facts">{FACTS.map(([Icon, t]) => <li key={t}><Icon size={26} strokeWidth={1.9} className="text-[#ffd60a]" />{t}</li>)}</ul>
    <button type="button" className="hero-stop" onClick={() => setStop(!stop)} aria-label={stop ? "Reanudar el movimiento" : "Pausar el movimiento"}>{stop ? <Play size={15} /> : <Pause size={15} />}</button>
  </section>;
}
