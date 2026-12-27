"use client";
import { motion, useReducedMotion } from "motion/react";
import { Mascot } from "./mascot";
/** La mascota entra de un salto. Con movimiento reducido aparece quieta. */
export function Celebrate({ name, accent }: { name: string; accent: string }) {
  const still = useReducedMotion();
  return <section className="mb-10 grid items-center gap-2 overflow-hidden rounded-[32px] px-7 pt-7 sm:grid-cols-[1fr_300px] sm:px-12 sm:pt-4" style={{ background: "#161512", color: "#fff", boxShadow: `inset 0 0 0 2px ${accent}` }} aria-label="Compra confirmada"><div className="sm:py-12"><h2 className="h2">Tu regalo para {name} está confirmado</h2><p className="mt-3 text-lg">Compra simulada: no se cobró nada.</p></div><motion.div className="mx-auto" initial={still ? false : { y: 160, scale: 0.7, rotate: -14 }} animate={{ y: 0, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 170, damping: 11, delay: 0.15 }}><motion.div animate={still ? undefined : { y: [0, -12, 0] }} transition={{ duration: 0.9, repeat: 3, delay: 1.1, ease: "easeInOut" }}><Mascot size={280} /></motion.div></motion.div></section>;
}
