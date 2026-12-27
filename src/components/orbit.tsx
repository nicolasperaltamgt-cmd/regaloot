/** Logos de las plataformas girando alrededor de la mascota. Solo CSS: se frena con «reducir movimiento». */
const Kick = () => <svg viewBox="0 0 24 24" className="size-[52%]"><path fill="#53fc18" d="M3 2h6v5h2V5h2V2h7v7h-2v2h-2v2h2v2h2v7h-7v-3h-2v-2H9v5H3z" /></svg>;
const Youtube = () => <svg viewBox="0 0 24 24" className="size-[64%]"><path fill="#f00" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8z" /><path fill="#fff" d="M9.6 15.6V8.4l6.2 3.6z" /></svg>;
const Twitch = () => <svg viewBox="0 0 24 24" className="size-[54%]"><path fill="#fff" d="M6 1.7h15v11L16.300 17H13l-3 3v-3H6z" /><path fill="#9146ff" d="M6 0 1.700 4.300v15.400h5.100V24l4.300-4.300h3.400l7.800-7.700V0zm14.600 11.100-3.500 3.500h-3.400l-3 3v-3H6.800V1.700h13.800z" /><path fill="#9146ff" d="M16.300 4.700H18v5.200h-1.700zM11.600 4.700h1.700v5.200h-1.700z" /></svg>;
const Ring = ({ items, className = "" }: { items: React.ReactNode[]; className?: string }) => <div className={`orbit ${className}`}>{items.map((x, i) => <span key={i} className="orbit-item" style={{ "--a": `${(360 / items.length) * i}deg` } as React.CSSProperties}><span className="orbit-chip">{x}</span></span>)}</div>;

export function Orbit() {
  return <div role="img" aria-label="Kick, YouTube y Twitch girando alrededor de la mascota de Regaloot" className="orbits">
    <Ring items={[<Kick key="k" />, <Youtube key="y" />, <Twitch key="t" />]} />
    <Ring className="orbit-in" items={[<Twitch key="t" />, <Kick key="k" />, <Youtube key="y" />]} />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/img/mascota.webp" alt="" loading="lazy" className="absolute inset-0 m-auto h-[40%] w-auto" />
  </div>;
}
