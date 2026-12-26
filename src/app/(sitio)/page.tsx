import { Advisor } from "@/components/advisor";
import { Mascot } from "@/components/mascot";
import { advise } from "@/domain/advice";
import { HeroScene } from "@/components/hero-scene";
import Link from "next/link";
import { ArrowRight, Check, EyeOff, Gift, MapPin, Search, Share2, ShieldCheck, Truck, Video, Zap } from "lucide-react";
import { CreatorCard } from "@/components/cards";
import { CreatorSearch } from "@/components/search";
import { Photo } from "@/components/ui";
import { Faq } from "@/components/faq";
import { ars } from "@/domain/finance";
import { CATS } from "@/domain/types";
import { publicCreator } from "@/domain/views";
import { demoMode } from "@/server/mode";
import { RealHome } from "@/real/home";
import { store } from "@/server/store";

export default async function Home() {
  if (!demoMode) return <RealHome />;
  const db = (await store.read()), creators = db.creators.filter((c) => !c.suspended).map(publicCreator), star = creators.find((c) => c.handle === "benjaclutch") ?? creators[0];
  const featured = ["lunavera", "tuterios", "morapixel", "benjaclutch", "djroma", "valesuena", "julirueda"].flatMap((h) => creators.filter((c) => c.handle === h && c.socials.kick)).slice(0, 4);
  const advised = creators.filter((c) => c.socials.kick && db.creators.some((x) => x.handle === c.handle && x.pointId)).slice(0, 12);
  const pop = ["auris", "teclado", "mouse", "guitarra", "pelota", "zapas", "planta", "joystick"].flatMap((id) => db.products.filter((p) => p.id === id && p.active));
  const heroWishes = ["headset", "monitor", "silla"].flatMap((id) => db.products.filter((p) => p.id === id && p.active && db.wishes.some((w) => w.handle === star.handle && w.productId === id)).map((p) => ({ id: p.id, name: p.name, price: p.price, photo: p.photo })));
  return (
    <>
      <section data-theme="dark" className="relative overflow-hidden bg-bg text-ink">
        <div className="wrap relative grid gap-9 pb-10 pt-8 lg:min-h-[620px] lg:grid-cols-2 lg:items-center lg:gap-10 lg:py-10">
          <div className="relative z-10">
            <p className="mb-6 inline-flex items-center gap-2.5 rounded-full border px-4 py-2 font-semibold"><Video size={20} className="text-brand-ink" />Para streamers de Kick</p>
            <h1 className="font-extrabold !leading-[1.1] text-[clamp(2.05rem,4.45vw,3.55rem)]"><span className="block sm:whitespace-nowrap">Tu comunidad te banca.</span><span className="block sm:whitespace-nowrap"><span className="relative inline-block text-brand-ink">Tu privacidad,<svg viewBox="0 0 300 16" preserveAspectRatio="none" className="absolute -bottom-2.5 left-[12%] h-2.5 w-[84%]" aria-hidden><path d="M4 13C80 3 200 2 296 8" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg></span> también.</span></h1>
            <p className="mt-8 max-w-lg text-lg text-muted lg:text-xl">Recibí regalos de tus seguidores sin compartir tu dirección. Vos creás contenido, nosotros nos encargamos del resto.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row"><Link href="/crear" className="btn btn-main min-h-14 whitespace-nowrap px-6 text-lg"><Gift size={21} />Creá tu Regaloot<ArrowRight size={20} /></Link><Link href="/explorar" className="btn btn-line min-h-14 whitespace-nowrap px-6 text-lg"><Search size={21} />Explorar streamers</Link></div>
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2"><span className="flex items-center gap-2"><ShieldCheck size={21} className="text-brand-ink" />Tu dirección, siempre privada</span><span className="flex items-center gap-2"><Zap size={21} className="text-brand-ink" />Gratis para streamers</span></p>
          </div>
          <HeroScene creator={star} wishes={heroWishes} />
        </div>
        <div className="wrap relative"><ul className="grid gap-7 border-t py-9 md:grid-cols-3 md:gap-0 md:divide-x">{([[Gift, "Elegí tus regalos", "Armá tu lista con lo que de verdad querés."], [Truck, "Nos encargamos del envío", "Coordinamos la compra y la entrega por vos."], [ShieldCheck, "Seguro y privado", "Tu comunidad te regala sin conocer tu dirección."]] as const).map(([I, t, d]) => <li key={t} className="flex items-center gap-4 md:px-6 md:first:pl-0 md:last:pr-0"><span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-info-bg text-brand-ink"><I size={30} /></span><div><h2 className="font-display text-xl font-bold">{t}</h2><p className="text-muted">{d}</p></div></li>)}</ul></div>
      </section>

      <section className="bg-brand text-onbrand" aria-label="Buscador"><div className="wrap grid items-center gap-6 py-10 md:grid-cols-[1fr_1.3fr] md:py-14"><h2 className="h2">¿A quién querés sorprender?</h2><div className="text-ink"><CreatorSearch creators={creators} /></div></div></section>

      <section className="section wrap" aria-labelledby="consejo"><div className="grid gap-x-12 gap-y-6 lg:grid-cols-[330px_minmax(0,1fr)] lg:items-center"><div className="flex items-center gap-5 lg:block"><Mascot size={400} className="max-lg:!h-[170px] max-lg:!w-auto" /><div><h2 id="consejo" className="h2 lg:mt-5">¿Qué le regalo?</h2><p className="mt-2 text-lg text-muted">Elegí un streamer y te digo qué le regalaría yo.</p></div></div><Advisor wide who={advised.map(({ handle, name, avatar }) => ({ handle, name, avatar }))} start={advised[0].handle} first={advise(db, advised[0].handle, 0, "sorpresa") ?? undefined} /></div></section>

      <section className="wrap pb-[clamp(56px,8vw,112px)]"><div className="mb-7 flex items-end justify-between gap-4"><div><h2 className="h2 flex flex-wrap items-center gap-x-4 gap-y-2">Streamers de Kick</h2><p className="mt-2 text-lg text-muted">La primera comunidad de Regaloot. Los perfiles de la demo son ficticios.</p></div><Link href="/explorar" className="btn btn-line btn-sm hidden whitespace-nowrap sm:inline-flex">Ver todos</Link></div>
        <div className="row-scroll md:mx-0 md:grid md:grid-cols-4 md:gap-5 md:px-0">{featured.map((c) => <CreatorCard key={c.handle} c={c} className="w-[74vw] max-w-[300px] shrink-0 snap-center md:w-auto md:max-w-none" />)}</div>
      </section>

      <section className="wrap pb-[clamp(56px,8vw,112px)]"><h2 className="h2">Regalos que la gente elige</h2>
        <div className="row-scroll my-6">{CATS.map((c) => <Link key={c} href={`/explorar?ver=regalos&cat=${encodeURIComponent(c)}`} className="chip">{c}</Link>)}</div>
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 md:grid-cols-4 md:gap-x-5">{pop.map((p) => <Link key={p.id} href={`/producto/${p.id}`} className="group"><span className="relative block aspect-square overflow-hidden rounded-[22px] bg-surface"><Photo p={p.photo} alt="" sizes="(max-width: 768px) 50vw, 290px" className="transition duration-500 group-hover:scale-[1.04]" /></span><span className="mt-3 block font-semibold leading-snug">{p.name}</span><span className="font-display text-xl font-bold">{ars(p.price)}</span></Link>)}</div>
      </section>

      <section id="como-funciona" className="bg-surface"><div className="wrap section"><h2 className="h2 max-w-2xl">Un regalo real llega sin que nadie sepa dónde vivís</h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6">{([["/img/regalo-setup", "Tu comunidad elige", "Entran a tu enlace, eligen algo de tu lista y lo pagan. No necesitan crear una cuenta."], ["/img/etiqueta", "El comercio despacha", "Prepara el paquete con un código. En la etiqueta no figura tu nombre ni tu domicilio."], ["/img/paquete", "Lo retirás cuando podés", "Te avisamos y mostrás un código privado en el punto que elegiste. Nadie más ve cuál es."]] as const).map(([p, t, d]) => <li key={t}><div className="relative aspect-[4/3] overflow-hidden rounded-[26px]"><Photo p={p} alt="" sizes="(max-width: 768px) 95vw, 400px" /></div><h3 className="h3 mt-5">{t}</h3><p className="mt-2 text-muted">{d}</p></li>)}</ol>
      </div></section>

      <section className="section wrap grid gap-5 md:grid-cols-2">
        {([["Para creadores", "/crear", "Empezar gratis", ["Armás tu lista con productos de comercios argentinos", "Tu domicilio no se pide en ningún momento", "Mostrás cada regalo en vivo con alertas para OBS", "No pagás comisión ni suscripción"]], ["Para fans", "/explorar", "Hacer un regalo", ["Regalás algo que esa persona de verdad quiere", "Ves todos los costos antes de confirmar", "Elegís si aparece tu nombre o va anónimo", "Seguís el estado hasta que lo retira"]]] as const).map(([t, h, b, l], i) => <div key={t} className={`flex flex-col rounded-[30px] p-7 md:p-10 ${i ? "bg-surface" : "bg-ink text-bg"}`}><h2 className="h2">{t}</h2><ul className="my-7 grid gap-4 text-lg">{l.map((x) => <li key={x} className="flex gap-3"><Check className="mt-0.5 shrink-0" size={22} />{x}</li>)}</ul><Link href={h} className={`btn mt-auto self-start ${i ? "btn-ink" : "btn-main"}`}>{b}<ArrowRight size={19} /></Link></div>)}
      </section>

      <section id="privacidad" className="wrap pb-[clamp(56px,8vw,112px)]"><div className="grid gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
        <div><h2 className="h2">Cada parte ve solo lo que necesita</h2><p className="mt-4 text-lg text-muted">El punto de retiro y el código se guardan separados del pedido público. Si un dato no le sirve a alguien para hacer su parte, no le llega.</p></div>
        <div className="overflow-x-auto rounded-[26px] bg-surface p-3 sm:p-6"><table className="tbl text-center"><thead><tr><th>Qué puede ver</th>{["Fan", "Comercio", "Creador"].map((x) => <th key={x} className="!text-center">{x}</th>)}</tr></thead><tbody>{([["Producto y estado", 1, 1, 1], ["Mensaje del regalo", 1, 0, 1], ["Punto de retiro", 0, 0, 1], ["Código de retiro", 0, 0, 1], ["Email del comprador", 1, 0, 0]] as const).map(([t, ...v]) => <tr key={t}><td className="text-left font-medium">{t}</td>{v.map((x, i) => <td key={i}>{x ? <><Check className="inline text-ok" size={22} /><span className="sr-only">Sí</span></> : <><EyeOff className="inline text-muted" size={20} /><span className="sr-only">No</span></>}</td>)}</tr>)}</tbody></table><p className="hint mt-3">¿Y el domicilio del creador? Nadie lo ve, porque nunca lo pedimos.</p></div>
      </div></section>

      <section className="wrap"><Link href="/marcas" className="group grid overflow-hidden rounded-[32px] bg-[#050a07] text-white md:grid-cols-[1fr_1.1fr]"><span className="order-last block px-7 pb-12 pt-6 md:order-none md:self-center md:py-16 md:pl-14 md:pr-4"><span className="h2 block font-display font-bold leading-[1.08]">Tus productos, en la lista de deseos de una comunidad</span><span className="mt-4 block text-lg text-white/90">Buscamos los primeros comercios y marcas para lanzar juntos.</span><span className="btn mt-7 bg-white text-[#0b0b10]">Conocer la propuesta<ArrowRight size={19} /></span></span><span className="relative block aspect-[4/3]"><Photo p="/img/caja-abierta" alt="" sizes="(max-width: 768px) 100vw, 660px" className="transition duration-700 group-hover:scale-[1.02]" /></span></Link></section>

      <section className="section wrap grid gap-8 lg:grid-cols-[.7fr_1.3fr]"><h2 className="h2">Preguntas frecuentes</h2><Faq /></section>

      <section data-theme="dark" className="overflow-hidden bg-[#010501] text-ink" aria-labelledby="cierre"><h2 id="cierre" className="sr-only">Tu enlace, listo en cinco minutos</h2>
        <Link href="/crear" className="group mx-auto hidden max-w-[1600px] lg:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/cierre.webp" alt="Elegís qué querés, elegís dónde retirar y compartís. Creá tu Regaloot." width={2000} height={667} loading="lazy" className="h-auto w-full transition duration-500 [mask-image:linear-gradient(to_right,transparent,#000_2%,#000_98%,transparent)] group-hover:brightness-110" />
        </Link>
        <div className="wrap py-12 lg:hidden"><div className="overflow-hidden rounded-[30px] border-2 border-brand bg-[#041003] px-5 pb-6 shadow-[0_0_36px_-6px_var(--brand)] sm:px-8"><div className="-mx-5 flex items-end justify-between gap-2 sm:-mx-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/cierre-mascota.webp" alt="" loading="lazy" className="w-[54%] max-w-[300px] [mask-image:linear-gradient(to_bottom,#000_82%,transparent),linear-gradient(to_right,#000_90%,transparent)] [mask-composite:intersect]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/cierre-regalo.webp" alt="" loading="lazy" className="w-[44%] max-w-[260px] [mask-image:linear-gradient(to_bottom,#000_86%,transparent),linear-gradient(to_right,transparent,#000_10%)] [mask-composite:intersect]" /></div>
          <p aria-hidden className="mt-4 font-display text-[clamp(2rem,9.5vw,3.4rem)] font-extrabold italic leading-[1.02]">Tu enlace, listo en <span className="text-brand">cinco minutos</span></p>
          <ul className="my-6 flex flex-wrap gap-2.5">{([[Gift, "Elegís qué querés"], [MapPin, "Elegís dónde retirar"], [Share2, "Compartís"]] as const).map(([I, t]) => <li key={t} className="flex items-center gap-2 rounded-full border border-brand px-4 py-2"><I size={19} className="text-brand" />{t}</li>)}</ul>
          <Link href="/crear" className="btn btn-main min-h-14 w-full text-lg">Creá tu Regaloot<ArrowRight size={20} /></Link></div></div>
      </section>
    </>
  );
}
