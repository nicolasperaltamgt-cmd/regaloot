"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle, X } from "lucide-react";
import { enterDemo, logout, present, testAlert } from "@/server/actions";
import { Logo } from "./logo";
import { Mascot } from "./mascot";
import { toast } from "./ui";
type Step = { t: string; d: string; who: string; wide?: boolean; run?: (tk: string) => Promise<string>; url: (tk: string) => string };
const must = async <T,>(p: Promise<{ ok: true; data: T } | { ok: false; error: string }>) => { const r = await p; if (!r.ok) throw new Error(r.error); return r.data; };
const as = (id: string) => must(enterDemo(id));
const FULL: Step[] = [
  { who: "Streamer", t: "Luna comparte un solo enlace", d: "Su lista, sus redes y su estilo. En ningún lado dice dónde vive ni dónde retira.", run: () => must(present("preparar", "")), url: () => "/lunavera" },
  { who: "Fan", t: "Un fan elige unos auriculares", d: "Compra sin crear cuenta. Ve todos los costos y que la marca Brío paga una parte, siempre identificada como patrocinio.", url: () => "/lunavera/regalar/auris" },
  { who: "Fan", t: "Paga y recibe la confirmación", d: "El cobro es simulado. Le queda un enlace privado para seguir el regalo.", run: (tk) => must(present("comprar", tk)), url: (tk) => `/pedido/${tk}?nuevo=1` },
  { who: "Comercio", t: "El comercio prepara un código", d: "Ve el producto y cuánto cobra. No ve para quién es ni a qué punto va.", wide: true, run: async (tk) => { await as("u-comercio"); return tk; }, url: () => "/comercio/pedidos" },
  { who: "Fan", t: "El fan ve que está en camino", d: "Estado general y fecha. Sin mapa, sin sucursal y sin código.", run: (tk) => must(present("despachar", tk)), url: (tk) => `/pedido/${tk}` },
  { who: "Streamer", t: "Luna se entera de que llegó", d: "Solo Luna ve el punto y puede pedir el código privado de retiro.", run: async (tk) => { const x = await must(present("disponible", tk)); await as("u-lunavera"); return x; }, url: () => "/panel/regalos" },
  { who: "Streamer", t: "Lo muestra en vivo", d: "La alerta para OBS lleva el nombre autorizado, el producto y un mensaje moderado. Nada de logística.", wide: true, run: async (tk) => { const x = await must(present("retirar", tk)); await as("u-lunavera"); setTimeout(() => void testAlert("auris"), 2500); return x; }, url: () => "/alerta/demo-lunavera?fondo=1" },
  { who: "Streamer", t: "Si algo falla, reclama desde su panel", d: "Un auricular llegó sin sonido. El paquete vuelve al comercio y se cambia sin que nadie comparta sus datos.", run: async (tk) => { const x = await must(present("reclamar", tk)); await as("u-lunavera"); return x; }, url: () => "/panel/devoluciones" },
  { who: "Marca", t: "La marca mide lo que vendió", d: "Impresiones, interacciones, regalos y ventas por creador. Las métricas de alcance son simuladas.", wide: true, run: async (tk) => { await as("u-sponsor"); return tk; }, url: () => "/sponsor" },
  { who: "Regaloot", t: "Cada operación tiene que cerrar", d: "Movés comisión, servicio, envío e impuestos y ves quién gana cuánto. Si da pérdida, la compra se bloquea.", wide: true, run: async (tk) => { await as("u-admin"); return tk; }, url: () => "/admin/simulador" },
  { who: "Próximo paso", t: "Buscamos a los primeros socios", d: "Todavía no hay acuerdos firmados. Los socios fundadores definen con nosotros las condiciones y las primeras campañas.", wide: true, run: async (tk) => { await logout(); return tk; }, url: () => "/marcas#contacto" },
];
const SPONSORS: Step[] = [
  { who: "La oportunidad", t: "Un momento de compra que hoy se pierde", d: "Los fans ya quieren regalar. Como el streamer no puede publicar su dirección, ninguna marca participa de ese gesto.", wide: true, run: () => must(present("preparar", "")), url: () => "/marcas" },
  { who: "Tu marca en la lista", t: "Tu producto, donde el fan ya está mirando", d: "Luna lo eligió para su lista. La etiqueta dice que es patrocinado y cuánto pone la marca.", url: () => "/lunavera#lista" },
  { who: "Fan", t: "Ponés una parte y regalar cuesta menos", d: "El fan ve tu aporte descontado del total. Podés probar la compra: no se cobra nada.", url: () => "/lunavera/regalar/auris" },
  { who: "Fan", t: "La venta queda confirmada", d: "Compra simulada. Queda asociada a tu campaña, al producto y al streamer.", run: (tk) => must(present("comprar", tk)), url: (tk) => `/pedido/${tk}?nuevo=1` },
  { who: "En vivo", t: "Tu producto aparece en pleno directo", d: "Cada regalo dispara una alerta en la transmisión, a la vista de toda la comunidad.", wide: true, run: async (tk) => { await as("u-lunavera"); setTimeout(() => void testAlert("auris"), 2500); return tk; }, url: () => "/alerta/demo-lunavera?fondo=1" },
  { who: "Tu panel", t: "Sabés qué vendió cada streamer", d: "Ventas, aporte y retorno por creador, producto y semana. El alcance y las impresiones de la demo son simulados.", wide: true, run: async (tk) => { await as("u-sponsor"); return tk; }, url: () => "/sponsor" },
  { who: "Tu panel", t: "Creás una campaña en un minuto", d: "Elegís productos, streamers, porcentaje y un tope de gasto. Probalo acá mismo: aparece enseguida en las listas.", wide: true, run: async (tk) => { await as("u-sponsor"); return tk; }, url: () => "/sponsor/campanas" },
  { who: "Próximo paso", t: "Sumate como socio fundador", d: "Todavía no hay acuerdos firmados. Los primeros socios definen con nosotros las condiciones y las campañas de lanzamiento.", wide: true, run: async (tk) => { await logout(); return tk; }, url: () => "/marcas#contacto" },
];
export function Deck({ sponsors }: { sponsors: boolean }) {
  const STEPS = sponsors ? SPONSORS : FULL;
  const [i, set] = useState(-1), [src, setSrc] = useState(""), [busy, setBusy] = useState(false), [box, setBox] = useState({ w: 0, h: 0 }), tk = useRef(""), n = useRef(0), holder = useRef<HTMLDivElement>(null), head = useRef<HTMLHeadingElement>(null);
  const go = useCallback(async (k: number) => {
    if (k < 0 || k >= STEPS.length) return;
    setBusy(true);
    try { const s = STEPS[k]; if (s.run) tk.current = await s.run(tk.current); if (!tk.current && !sponsors && k > 2) tk.current = await must(present("comprar", "")); n.current++; const u = s.url(tk.current), [p, hash] = u.split("#"); setSrc(`${p}${p.includes("?") ? "&" : "?"}paso=${n.current}${hash ? `#${hash}` : ""}`); set(k); setTimeout(() => head.current?.focus(), 50); } catch (e) { toast(e instanceof Error ? e.message : "No pudimos avanzar.", true); }
    setBusy(false);
  }, [STEPS, sponsors]);
  useEffect(() => { const el = holder.current; if (!el) return; const o = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight })); o.observe(el); return () => o.disconnect(); }, [i < 0]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const k = (e: KeyboardEvent) => { if (busy || i < 0) return; if (e.key === "ArrowRight") void go(i + 1); if (e.key === "ArrowLeft") void go(i - 1); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [i, busy, go]);
  const exit = async () => { await logout(); location.href = "/"; };
  if (i < 0) return <main id="contenido" className="wrap flex min-h-dvh flex-col pb-10"><header className="flex h-[72px] items-center"><Link href="/"><Logo /></Link></header><div className="grid flex-1 items-center gap-8 md:grid-cols-[1.2fr_1fr]"><div><h1 className="h1">{sponsors ? "Tu marca, en los regalos que la gente ya quiere hacer" : "Regaloot en diez minutos"}</h1><p className="mt-5 max-w-xl text-xl text-muted">{sponsors ? "Ocho pantallas de la app funcionando: la lista, la compra, la alerta en vivo y los resultados de tu campaña. Las marcas, los streamers y las métricas son ficticios." : "Seguí un regalo desde que un fan lo elige hasta que la marca ve la venta. Vas a usar la app real, con datos ficticios y sin crear una cuenta."}</p><button className="btn btn-main mt-8 min-h-14 px-8 text-lg" disabled={busy} onClick={() => void go(0)}>{busy && <LoaderCircle className="animate-spin" size={20} />}Empezar</button><Link href={sponsors ? "/presentacion" : "/presentacion?para=sponsors"} className="mt-6 block text-brand-ink underline">{sponsors ? "Ver el recorrido completo de la plataforma" : "Ver la versión para sponsors"}</Link></div><Mascot size={340} className="mx-auto max-md:!h-[220px] max-sm:!w-auto" /></div></main>;
  const s = STEPS[i], W = s.wide ? Math.max(1180, box.w) : 390, scale = s.wide ? Math.min(1, box.w / W) : Math.min(1, box.w / 390, Math.max(box.h, 1) / 780), H = s.wide ? box.h / (scale || 1) : 780;
  return <main id="contenido" className="flex h-dvh flex-col overflow-hidden">
    <header className="flex h-16 shrink-0 items-center gap-4 px-5"><Logo /><span className="ml-auto text-muted">{i + 1} de {STEPS.length}</span><button className="btn btn-line btn-sm" onClick={exit}><X size={18} />Salir</button></header>
    <div className="h-1 shrink-0 bg-surface"><div className="h-full bg-brand transition-[width] duration-300" style={{ width: `${((i + 1) / STEPS.length) * 100}%` }} /></div>
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <section className="shrink-0 px-5 py-4 lg:flex lg:w-[360px] lg:flex-col lg:justify-center lg:px-9" aria-live="polite"><span className="tag self-start bg-brand text-onbrand">{s.who}</span><h1 ref={head} tabIndex={-1} className="mt-3 text-2xl outline-none lg:text-[2.4rem]">{s.t}</h1><p className="mt-2 text-muted lg:mt-4 lg:text-lg">{s.d}</p>
        <div className="mt-8 hidden gap-3 lg:flex"><Nav n={STEPS.length} i={i} busy={busy} go={go} exit={exit} /></div></section>
      <div ref={holder} className="relative min-h-0 flex-1 overflow-hidden bg-surface lg:m-4 lg:ml-0 lg:rounded-[26px]"><div className={`absolute overflow-hidden bg-bg ${s.wide ? "left-0 top-0" : "left-1/2 top-1/2 rounded-[34px] shadow-2xl"}`} style={{ width: W * scale, height: H * scale, transform: s.wide ? undefined : "translate(-50%,-50%)" }}>{box.w > 0 && <iframe key={src} src={src} title={`Pantalla: ${s.t}`} style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0", border: 0 }} />}</div>{busy && <span className="absolute inset-0 grid place-items-center bg-bg/60"><LoaderCircle className="animate-spin text-brand-ink" size={40} /></span>}</div>
      <div className="flex shrink-0 gap-3 border-t p-4 pb-[max(16px,env(safe-area-inset-bottom))] lg:hidden"><Nav n={STEPS.length} i={i} busy={busy} go={go} exit={exit} /></div>
    </div></main>;
}
const Nav = ({ n, i, busy, go, exit }: { n: number; i: number; busy: boolean; go: (n: number) => Promise<void>; exit: () => void }) => <><button className="btn btn-line" aria-label="Anterior" disabled={busy || !i} onClick={() => void go(i - 1)}><ArrowLeft size={20} /></button>{i < n - 1 ? <button className="btn btn-main flex-1" disabled={busy} onClick={() => void go(i + 1)}>Siguiente<ArrowRight size={20} /></button> : <button className="btn btn-main flex-1" onClick={exit}>Terminar</button>}</>;
