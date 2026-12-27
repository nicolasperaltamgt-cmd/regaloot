"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { motion } from "motion/react";

/** Rayos de luz que bajan desde arriba. Basado en Light Rays, de Magic UI (magicui.design). Con «reducir movimiento» quedan solo los brillos quietos. */
type Ray = { left: number; rotate: number; width: number; swing: number; delay: number; duration: number; intensity: number };
const make = (n: number, cycle: number): Ray[] => Array.from({ length: n }, (_, i) => ({
  left: 6 + ((i + Math.random()) / n) * 88, rotate: -28 + Math.random() * 56, width: 160 + Math.random() * 160, swing: 0.8 + Math.random() * 1.8,
  delay: (i / n) * cycle * 0.5, duration: cycle * (0.75 + Math.random() * 0.5), intensity: 0.6 + Math.random() * 0.4,
}));

export function LightRays({ count = 7, color = "rgba(255, 184, 0, 0.52)", blur = 34, speed = 11, length = "85svh" }: { count?: number; color?: string; blur?: number; speed?: number; length?: string }) {
  const [rays, setRays] = useState<Ray[]>([]);
  useEffect(() => setRays(make(count, speed)), [count, speed]);
  const glow = (at: string, p: number) => <div className="absolute inset-0 opacity-60" style={{ background: `radial-gradient(circle at ${at}, color-mix(in srgb, ${color} ${p}%, transparent), transparent 70%)` }} />;
  return <div aria-hidden className="pointer-events-none absolute inset-0 isolate overflow-hidden" style={{ "--ray": color } as CSSProperties}>
    {glow("20% 12%", 28)}{glow("80% 8%", 20)}
    {rays.map((r, i) => <motion.div key={i} className="absolute -top-[12%] origin-top -translate-x-1/2 rounded-full bg-linear-to-b from-[color-mix(in_srgb,var(--ray)_70%,transparent)] to-transparent mix-blend-screen motion-reduce:hidden"
      style={{ left: `${r.left}%`, width: r.width, height: length, filter: `blur(${blur}px)` }} initial={{ opacity: 0, rotate: r.rotate }}
      animate={{ opacity: [0, r.intensity, 0], rotate: [r.rotate - r.swing, r.rotate + r.swing, r.rotate - r.swing] }}
      transition={{ duration: r.duration, delay: r.delay, repeat: Infinity, repeatDelay: r.duration * 0.1, ease: "easeInOut" }} />)}
  </div>;
}
