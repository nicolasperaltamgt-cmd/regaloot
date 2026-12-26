/** La mascota. Es decorativa: el texto de al lado siempre dice lo mismo. `size` es el alto. */
// eslint-disable-next-line @next/next/no-img-element
export const Mascot = ({ size = 180, className = "" }: { size?: number; className?: string }) => <img src="/img/mascota.webp" alt="" width={Math.round(size * 0.79)} height={size} loading="lazy" className={`shrink-0 object-contain ${className}`} style={{ height: size, width: Math.round(size * 0.79) }} />;
