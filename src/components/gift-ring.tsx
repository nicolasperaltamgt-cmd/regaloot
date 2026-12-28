"use client";
import dynamic from "next/dynamic";
import { src } from "@/config/photo";

/** Productos girando: ideas de lo que se puede regalar. Usa Circular Carousel, de React Bits. */
const CircularCarousel = dynamic(() => import("./CircularCarousel"), { ssr: false });
const items = ([["photo-1618366712010-f4ae9c647dcb", "Auriculares"], ["photo-1590602847861-f357a9332bbc", "Micrófono"], ["photo-1587829741301-dc798b83add3", "Teclado"], ["photo-1516035069371-29a1b244cc32", "Cámara"], ["photo-1523275335684-37898b6baf30", "Reloj"], ["/img/joystick", "Joystick"], ["photo-1561154464-82e9adf32764", "Tablet"], ["photo-1527814050087-3793815479db", "Mouse"], ["/img/monitor", "Monitor"], ["photo-1572569511254-d8f925fe2cbb", "Auriculares inalámbricos"], ["photo-1608043152269-423dbba4e7e1", "Parlante"], ["photo-1593642632823-8f785ba67e45", "Notebook"], ["photo-1606144042614-b2417e99c4e3", "Consola"], ["photo-1586953208448-b95a79798f07", "Celular"]] as const).map(([p, title]) => ({ src: src(p, 480), alt: title, title }));

export function GiftRing() {
  return <div className="ring-box"><div className="ring-in"><CircularCarousel items={items} cardWidth={330} aspectRatio={0.86} gap={40} speed={12} tilt={-6} cornerRadius={22} fadeColor="#ffd60a" depthFade={0.7} captions /></div></div>;
}
