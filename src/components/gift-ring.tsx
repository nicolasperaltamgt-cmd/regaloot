"use client";
import dynamic from "next/dynamic";
import { src } from "@/config/photo";

/** Productos girando: ideas de lo que se puede regalar. Usa Circular Carousel, de React Bits. */
const CircularCarousel = dynamic(() => import("./CircularCarousel"), { ssr: false });
const items = ([["/img/headset", "Auriculares"], ["photo-1560769629-975ec94e6a86", "Zapatillas"], ["/img/teclado", "Teclado"], ["photo-1778154904340-1e99b32d0ac7", "Guitarra"], ["/img/joystick", "Joystick"], ["photo-1553062407-98eeb64c6a62", "Mochila"], ["/img/microfono", "Micrófono"], ["photo-1784475844948-e9abada34215", "Mate"], ["photo-1670946839270-cc4febd43b09", "Silla gamer"], ["photo-1660926655155-8b1f8f9079f5", "Pelota"], ["/img/monitor", "Monitor"], ["photo-1517400847543-fd27a32c8d12", "Alfajores"]] as const).map(([p, title]) => ({ src: src(p, 480), alt: title, title }));

export function GiftRing() {
  return <div className="ring-box"><div className="ring-in"><CircularCarousel items={items} cardWidth={330} aspectRatio={0.86} gap={28} speed={12} tilt={-6} cornerRadius={22} fadeColor="#ffd60a" depthFade={0.7} captions /></div></div>;
}
