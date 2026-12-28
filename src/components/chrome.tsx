"use client";
import { brand } from "@/config/brand";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, LogOut, Menu, Moon, Sun, X } from "lucide-react";
import { logout } from "@/server/actions";
import { Logo } from "./logo";
import GradientText from "./GradientText";

export function ThemeBtn() {
  return <button className="icon-btn" aria-label="Cambiar entre modo claro y oscuro" onClick={() => {
    const el = document.documentElement, t = el.dataset.theme === "light" ? "dark" : "light";
    el.dataset.theme = t; document.cookie = `tema=${t};path=/;max-age=31536000;samesite=lax`;
  }}><Sun className="hidden [html[data-theme=dark]_&]:block" size={21} /><Moon className="hidden [html[data-theme=light]_&]:block" size={21} /></button>;
}
const realLinks = [["/pedir", "Pedir un regalo"], ["/explorar", "Streamers"], ["/marcas", "Marcas y comercios"], ["/ayuda", "Ayuda"]];
const demoLinks = [["/explorar", "Streamers de Kick"], ["/#como-funciona", "Cómo funciona"], ["/marcas", "Marcas y comercios"], ["/ayuda", "Ayuda"]];
export type Who = { name: string; home: string } | null;

export function Header({ who, real }: { who: Who; real?: boolean }) {
  const links = real ? realLinks : demoLinks;
  const [open, set] = useState(false), path = usePathname();
  const home = !!real && path === "/", [seen, setTone] = useState<string | undefined>("d"), tone = home ? (open ? "d" : seen ?? "d") : undefined;
  useEffect(() => set(false), [path]);
  // En la portada, el encabezado toma el color de la pantalla que tiene debajo.
  useEffect(() => { if (!home) return; const f = () => setTone([...document.querySelectorAll<HTMLElement>("[data-scene]")].find((s) => { const r = s.getBoundingClientRect(); return r.top <= 36 && r.bottom > 36; })?.dataset.scene); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, [home]);
  // Mientras se ve el logo grande de la portada, el del menú se esconde para no repetirlo.
  const [big, setBig] = useState(home), hide = home && big && !open;
  useEffect(() => { if (!home) return; const f = () => setBig((document.querySelector(".hero-logo")?.getBoundingClientRect().bottom ?? 0) > 72); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, [home]);
  useEffect(() => { document.documentElement.style.overflow = open ? "hidden" : ""; return () => { document.documentElement.style.overflow = ""; }; }, [open]);
  return (
    <header data-tone={tone} data-theme={tone === "d" ? "dark" : undefined} className="site-head sticky top-0 z-50">
      <div className="wrap flex h-16 items-center gap-2 lg:h-[72px]">
        <Link href="/" aria-label="Regaloot Beta, inicio" className={`mr-auto transition-[opacity,visibility] duration-300 ${hide ? "invisible opacity-0" : ""}`}><Logo /></Link>
        <nav aria-label="Principal" className="hidden items-center xl:flex">{links.map(([h, t]) => <Link key={h} href={h} className="rounded-xl px-4 py-2.5 font-medium hover:bg-surface aria-[current=page]:text-brand-ink" aria-current={path === h ? "page" : undefined}>{t}</Link>)}</nav>
        {!home && <span className="hidden sm:block"><ThemeBtn /></span>}
        {who ? <Link href={who.home} className="btn btn-ink btn-sm hidden whitespace-nowrap sm:inline-flex">Mi panel</Link> : <><Link href="/ingresar" className="btn btn-sm hidden hover:bg-surface sm:inline-flex">Ingresar</Link><Link href="/crear" className="btn btn-main btn-sm hidden whitespace-nowrap sm:inline-flex">Creá tu Regaloot</Link></>}
        <button className="icon-btn -mr-2 xl:hidden" aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} onClick={() => set(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && <nav aria-label="Menú" className="wrap flex h-[calc(100dvh-4rem)] flex-col overflow-y-auto overscroll-contain pb-[max(24px,env(safe-area-inset-bottom))] pt-4 lg:h-[calc(100dvh-72px)] xl:hidden"><div className="divide-y">{links.map(([h, t]) => <Link key={h} href={h} onClick={() => set(false)} aria-current={path === h ? "page" : undefined} className="flex items-center justify-between py-4 font-display text-[1.75rem] font-bold leading-tight aria-[current=page]:text-brand-ink">{t}<ArrowRight size={24} className="text-brand-ink" /></Link>)}</div><div className="mt-auto grid gap-3 pt-8">{!home && <div className="flex items-center justify-between text-muted sm:hidden">Modo claro u oscuro<ThemeBtn /></div>}{who ? <Link href={who.home} onClick={() => set(false)} className="btn btn-main min-h-14 text-lg">Mi panel</Link> : <><Link href="/crear" onClick={() => set(false)} className="btn btn-main min-h-14 text-lg">Creá tu Regaloot</Link><Link href="/ingresar" onClick={() => set(false)} className="btn btn-line min-h-14 text-lg">Ingresar</Link></>}</div></nav>}
    </header>
  );
}

export function Footer({ real, sells }: { real?: boolean; sells?: boolean }) {
  const cols: [string, [string, string][]][] = real ? [
    ["Fans", [["/pedir", "Pedile a tu streamer"], ["/explorar", "Streamers"]]],
    ["Streamers y marcas", [["/crear", "Creá tu Regaloot"], ["/marcas", "Sumá tu marca"]]],
    ["Soporte", [["/ayuda", "Centro de ayuda"], ["/legales", "Términos y privacidad"]]],
  ] : [
    ["Creadores", [["/crear", "Creá tu Regaloot"], ["/explorar", "Streamers de Kick"], ["/#privacidad", "Privacidad"]]],
    ["Marcas", [["/marcas", "Sumá tu marca"], ["/marcas#contacto", "Ser sponsor"], ["/presentacion", "Ver presentación"]]],
    ["Soporte", [["/ayuda", "Centro de ayuda"], ["/ayuda#devoluciones", "Devoluciones"], ["/legales", "Términos y privacidad"]]],
  ];
  return (
    <footer data-theme={real ? "dark" : undefined} className="border-t bg-bg text-ink">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-8 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)] md:gap-10 md:py-14">
        <div className="max-md:col-span-2">{real ? <p aria-hidden className="-mt-3 mb-5 select-none font-sans text-[3.6rem] font-medium leading-[1.2] tracking-[-.055em] md:text-[4.2rem]"><GradientText colors={["#ffd60a", "#ffc400", "#ffe45c"]} animationSpeed={6}>Regaloot</GradientText></p> : <Logo />}<p className={`max-w-xs text-muted ${real ? "" : "mt-4"}`}>{brand.slogan}</p><p className="text-muted" lang="en">Real gifts. Private address.</p></div>
        {cols.map(([t, l]) => <nav key={t} aria-label={t}><p className="mb-2 font-semibold">{t}</p>{l.map(([h, x]) => <Link key={h} href={h} className="block py-2 text-muted hover:text-ink">{x}</Link>)}</nav>)}
      </div>
      <div className="wrap border-t py-6 text-sm text-muted">{real ? sells ? <>Versión Beta. <Link href="/ayuda#devoluciones" className="font-semibold text-ink underline">Botón de arrepentimiento</Link>.</> : "Versión Beta. Las compras todavía no están abiertas." : "Demostración de producto. Creadores, comercios, marcas y métricas son ficticios; los pagos y envíos son simulados."} Regaloot es independiente y no está afiliado a Kick, YouTube ni Twitch. Fotos: <a className="underline" href="https://unsplash.com" rel="noreferrer" target="_blank">Unsplash</a>.</div>
    </footer>
  );
}

export type Tab = { href: string; label: string; icon: React.ReactNode; dot?: boolean };
/** Marco de los paneles: barra lateral en escritorio, barra inferior o pestañas en el teléfono. */
export function Shell({ who, sub, tabs, children, bottom }: { who: string; sub: string; tabs: Tab[]; children: React.ReactNode; bottom?: boolean }) {
  const path = usePathname(), router = useRouter();
  const on = (h: string) => path === h || (h.split("/").length > 2 && path.startsWith(h + "/"));
  const out = async () => { await logout(); router.push("/"); router.refresh(); };
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r p-5 lg:flex">
        <Link href="/" className="py-1 pl-1"><Logo /></Link>
        <nav aria-label="Panel" className="mt-8 grid gap-1">{tabs.map((t) => <Link key={t.href} href={t.href} aria-current={on(t.href) ? "page" : undefined} className="flex min-h-11 items-center gap-3 rounded-xl px-3 font-medium text-muted transition hover:bg-surface hover:text-ink aria-[current=page]:bg-surface aria-[current=page]:text-ink">{t.icon}{t.label}{t.dot && <span className="ml-auto size-2.5 rounded-full bg-brand" aria-label="Hay novedades" />}</Link>)}</nav>
        <div className="mt-auto pt-8"><p className="px-3 font-semibold">{who}</p><p className="px-3 text-sm text-muted">{sub}</p><div className="mt-3 flex"><ThemeBtn /><button className="icon-btn" aria-label="Cerrar sesión" onClick={out}><LogOut size={20} /></button></div></div>
      </aside>
      <div>
        <header className="sticky top-0 z-40 bg-bg/94 backdrop-blur-md lg:hidden">
          <div className="wrap flex h-16 items-center"><Link href="/" aria-label="Regaloot Beta, inicio" className="mr-auto"><Logo /></Link><ThemeBtn /><button className="icon-btn" aria-label="Cerrar sesión" onClick={out}><LogOut size={20} /></button></div>
          {!bottom && <nav aria-label="Panel" className="row-scroll mx-0 pb-3">{tabs.map((t) => <Link key={t.href} href={t.href} className="chip" aria-current={on(t.href) ? "page" : undefined}>{t.icon}{t.label}</Link>)}</nav>}
        </header>
        <main id="contenido" className="mx-auto w-full max-w-[1120px] px-5 pb-32 pt-6 lg:px-10 lg:pb-16 lg:pt-10">{children}</main>
      </div>
      {bottom && <nav aria-label="Panel" className="fixed inset-x-0 bottom-0 z-40 grid auto-cols-fr grid-flow-col border-t bg-bg pb-[env(safe-area-inset-bottom)] lg:hidden">{(tabs.length <= 4 ? tabs : tabs.slice(0, 4).concat({ href: "/panel/mas", label: "Más", icon: <Menu size={21} />, dot: tabs.slice(4).some((t) => t.dot) })).map((t) => <Link key={t.href} href={t.href} aria-current={on(t.href) || (t.href === "/panel/mas" && tabs.slice(4).some((x) => on(x.href))) ? "page" : undefined} className="relative grid min-h-16 place-items-center content-center gap-1 text-[13px] font-medium text-muted aria-[current=page]:text-brand-ink">{t.icon}{t.label}{t.dot && <span className="absolute right-[28%] top-2.5 size-2 rounded-full bg-brand" />}</Link>)}</nav>}
    </div>
  );
}
export const Title = ({ children, sub, side }: { children: React.ReactNode; sub?: React.ReactNode; side?: React.ReactNode }) => <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-[clamp(1.9rem,4vw,2.7rem)]">{children}</h1>{sub && <p className="mt-2 max-w-2xl text-muted">{sub}</p>}</div>{side}</div>;
