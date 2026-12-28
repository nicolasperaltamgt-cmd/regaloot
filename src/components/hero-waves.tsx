"use client";
import dynamic from "next/dynamic";

/** Fondo de la portada: ondas de puntitos en blanco y negro. Se carga después del texto, para que la portada aparezca enseguida. */
const PatternWaves = dynamic(() => import("./PatternWaves"), { ssr: false });
export function HeroWaves({ paused = false }: { paused?: boolean }) {
  return <div aria-hidden className="pointer-events-none hero-waves"><PatternWaves preset="silk" color="#ffffff" backgroundColor="#0a0a0a" spacing={6} markSize={0.78} fade="none" opacity={0.85} interactive={false} paused={paused} /></div>;
}
