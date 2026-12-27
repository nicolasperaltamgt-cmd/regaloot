"use client";
import { useEffect, useRef, useState } from "react";

/** Letras que se desordenan y se acomodan solas, cada tanto y solo a la vista. Basado en Gibberish Text, de Animata (animata.design). */
export function Gibberish({ text, className = "" }: { text: string; className?: string }) {
  const box = useRef<HTMLSpanElement>(null), [shown, setShown] = useState(text);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tick = 0, again = 0;
    const stop = () => { clearInterval(tick); clearTimeout(again); setShown(text); };
    const run = () => {
      let n = 0;
      tick = window.setInterval(() => {
        n++; setShown([...text].map((l, i) => (n > 8 + i * 3 ? l : String.fromCharCode(65 + Math.floor(Math.random() * 26)))).join(""));
        if (n > 8 + text.length * 3) { clearInterval(tick); again = window.setTimeout(run, 5000); }
      }, 40);
    };
    const io = new IntersectionObserver(([e]) => { stop(); if (e.isIntersecting) run(); }, { threshold: 0.6 }); io.observe(box.current!);
    return () => { io.disconnect(); clearInterval(tick); clearTimeout(again); };
  }, [text]);
  return <span ref={box} className={`inline-flex font-mono ${className}`}><span className="sr-only">{text}</span>{[...shown].map((l, i) => <span key={i} aria-hidden className="inline-block w-[1.25ch] text-center">{l}</span>)}</span>;
}
