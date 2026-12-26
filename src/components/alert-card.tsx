"use client";
import { motion } from "motion/react";
import type { AlertCfg } from "@/domain/types";
import { on } from "./cards";
import { Photo } from "./ui";
export type AlertItem = { id: string; fan: string; product: string; photo: string; message: string };
export function AlertCard({ a, cfg }: { a: AlertItem; cfg: Omit<AlertCfg, "key"> }) {
  const band = cfg.style === "banda";
  return <motion.div initial={band ? { x: "-105%" } : { y: 60, opacity: 0, scale: 0.9 }} animate={{ x: 0, y: 0, opacity: 1, scale: 1 }} exit={band ? { x: "-105%" } : { y: -30, opacity: 0 }} transition={{ type: "spring", stiffness: 210, damping: 22 }} style={{ background: cfg.color, color: on(cfg.color) }} className={`flex items-center gap-5 overflow-hidden ${band ? "w-full p-3.5 pr-8" : "w-full max-w-[480px] rounded-[28px] p-4 pr-7"}`}>
    <motion.span initial={{ rotate: -14, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ delay: 0.22, type: "spring", stiffness: 260, damping: 13 }} className={`relative shrink-0 overflow-hidden rounded-[18px] bg-white ${band ? "size-16" : "size-28"}`}><Photo p={a.photo} alt="" sizes="240px" priority /></motion.span>
    <span><span className="block text-lg leading-tight">{a.fan} te regaló</span><span className="block font-display text-[1.65rem] font-extrabold leading-[1.1]">{a.product}</span>{cfg.showMessage && a.message && <span className="mt-1.5 block text-[17px] leading-snug">{a.message}</span>}</span></motion.div>;
}
