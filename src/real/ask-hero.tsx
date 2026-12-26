import { AskForm } from "@/components/ask";
/** Bloque «¿Qué le regalarías?». Siempre oscuro, porque las fotos se funden con el fondo. */
export function AskHero({ known, init, main }: { known: { handle: string; name: string }[]; init?: string; main?: boolean }) {
  const H = main ? "h1" : "h2";
  return <section data-theme="dark" className="overflow-hidden bg-[#060807] text-ink"><div className="wrap grid items-center gap-8 py-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:py-16">
    <div>{/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/pedir-caja.webp" alt="" width={110} height={100} className="-mb-1 -ml-2 w-[84px] mix-blend-lighten [mask-image:radial-gradient(closest-side,#000_80%,transparent)] lg:w-[104px]" />
      <H className="font-display text-[clamp(2.2rem,4.3vw,3.5rem)] font-extrabold leading-[1.08]">¿Qué le <span className="text-brand">regalarías</span>?</H>
      <p className="mt-3 text-lg text-muted lg:text-xl">Cualquier producto, para cualquier streamer.</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/pedir-regalos.webp" alt="Auriculares, un joystick y una caja de regalo verde" width={800} height={383} className="mx-auto mt-4 h-auto w-full max-w-[640px] mix-blend-lighten [mask-image:linear-gradient(to_right,transparent,#000_14%,#000_88%,transparent),linear-gradient(to_bottom,transparent,#000_12%,#000_90%,transparent)] [mask-composite:intersect]" /></div>
    <AskForm known={known} init={init} /></div></section>;
}
