import { AskForm } from "@/components/ask";
import { Mascot } from "@/components/mascot";
/** Bloque «¿Qué le regalarías?». Siempre oscuro, porque las fotos se funden con el fondo. En el celular la foto va de borde a borde y la mascota se apoya en el formulario. */
export function AskHero({ known, init, main }: { known: { handle: string; name: string }[]; init?: string; main?: boolean }) {
  const H = main ? "h1" : "h2";
  return <section data-theme="dark" className="relative -mt-px overflow-hidden bg-bg text-ink"><div className="wrap grid items-center pb-10 pt-1 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:py-16">
    <div className="relative">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/pedir-regalos.webp" alt="Auriculares, un joystick y una caja de regalo amarilla" width={800} height={383} className="-mx-5 h-auto w-[calc(100%+40px)] max-w-none mix-blend-lighten [mask-image:linear-gradient(to_bottom,transparent,#000_12%,#000_86%,transparent)] sm:mx-auto sm:w-full sm:max-w-[640px] lg:[mask-composite:intersect] lg:[mask-image:linear-gradient(to_right,transparent,#000_14%,#000_88%,transparent),linear-gradient(to_bottom,transparent,#000_12%,#000_90%,transparent)]" />
      <div className="flex items-end justify-between gap-2 lg:block"><div className="pb-5 lg:pb-0"><H className="font-display text-[clamp(2.3rem,12vw,3.6rem)] font-extrabold leading-[.98] lg:text-[clamp(2.2rem,4.3vw,3.5rem)] lg:leading-[1.08]">¿Qué le <span className="text-brand max-lg:block">regalarías<span className="text-ink">?</span></span></H>
        <p className="mt-2.5 text-[16px] leading-snug text-muted lg:mt-3 lg:text-xl">Cualquier producto, para cualquier streamer.</p></div>
        <div className="-mb-4 w-[96px] shrink-0 overflow-hidden lg:hidden"><Mascot size={121} className="peek" /></div></div></div>
    <AskForm known={known} init={init} /></div></section>;
}
