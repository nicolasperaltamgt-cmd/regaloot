"use client";
import { Mascot } from "./mascot";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Camera, Check, LoaderCircle, X } from "lucide-react";
import { brand } from "@/config/brand";
import { avatars, covers } from "@/config/covers";
import { ars } from "@/domain/finance";
import { handle as handleRule, s as schema, socials as socialRule } from "@/domain/schemas";
import { NICHES, SOCIALS, type Social } from "@/domain/types";
import { handleFree, signup } from "@/server/actions";
import { Logo } from "./logo";
import { PointMap, type PointView } from "./point-map";
import { ShareBody } from "./share";
import { Avatar, Photo, UploadBtn } from "./ui";

type Prod = { id: string; name: string; cat: string; price: number; photo: string };
const NAMES: Record<Social, string> = { kick: "Kick", twitch: "Twitch", youtube: "YouTube", instagram: "Instagram", tiktok: "TikTok" };
const STEPS = ["Creá tu cuenta", "Elegí tu nombre de usuario", "Sumá una foto de perfil", "Elegí tu portada", "Contá quién sos", "¿Cuál es tu canal de Kick?", "¿Qué te gustaría recibir?", "Elegí tu punto de retiro seguro", "Tu Regaloot está listo"];
const SUBS = ["Es gratis y no te vamos a pedir tu domicilio.", "Va a ser tu enlace público.", "La ven tus fans al entrar a tu perfil.", "Podés cambiarla cuando quieras.", "Una o dos frases alcanzan.", "Es la red principal de Regaloot. Si todavía no tenés, podés seguir igual.", "Elegí al menos uno. Después sumás más desde tu panel.", "Solo vos lo ves. Lo podés cambiar para pedidos futuros.", "Compartí tu enlace para empezar a recibir regalos."];

export function Onboarding({ points, products, real, user }: { real: boolean; user: string; points: PointView[]; products: Prod[] }) {
  const router = useRouter(), head = useRef<HTMLHeadingElement>(null);
  const [i, setI] = useState(0), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [free, setFree] = useState<boolean | null>(null);
  const [d, set] = useState({ email: "", password: "", adult: false, handle: user, name: "", avatar: avatars[0], cover: covers[0], bio: "", niche: NICHES[0] as string, socials: (real && user ? { kick: user } : {}) as Partial<Record<Social, string>>, products: [] as string[], pointId: "" });
  const up = (p: Partial<typeof d>) => { set((x) => ({ ...x, ...p })); setErr(""); };
  useEffect(() => { if (i) head.current?.focus(); scrollTo(0, 0); }, [i]);
  useEffect(() => { setFree(null); if (!handleRule.safeParse(d.handle).success) return; const h = setTimeout(async () => setFree(await handleFree(d.handle).catch(() => null)), 350); return () => clearTimeout(h); }, [d.handle]);
  const problem = (): string => {
    const f = schema.signup.shape, m = (r: { success: boolean; error?: { issues: { message: string }[] } }) => (r.success ? "" : r.error!.issues[0].message);
    if (i === 0) return m(f.email.safeParse(d.email)) || m(f.password.safeParse(d.password)) || (real && !d.adult ? "Para crear una cuenta tenés que ser mayor de 18 años." : "");
    if (i === 1) return m(f.name.safeParse(d.name)) || m(handleRule.safeParse(d.handle)) || (free === false ? "Ese nombre de usuario ya está en uso." : "");
    if (i === 5) return m(socialRule.safeParse(d.socials)) || (real && !Object.values(d.socials).some(Boolean) ? "Sumá al menos un canal para que podamos verificarlo." : "");
    if (i === 6) return d.products.length ? "" : "Elegí al menos un producto.";
    if (i === 7) return d.pointId ? "" : "Elegí un punto de retiro.";
    return "";
  };
  const total = real ? 7 : 9, at = real && i === 8 ? 7 : i + 1;
  const next = async () => {
    const p = problem(); if (p) return setErr(p);
    if (i < (real ? 5 : 7)) return setI(i + 1);
    setBusy(true);
    try { const r = await signup(d); if (r.ok) setI(8); else setErr(r.error); } catch { setErr("No hay conexión con el servidor. Probá de nuevo."); }
    setBusy(false);
  };
  const pick = (list: string[], key: "avatar" | "cover", round: boolean) => <div className={`grid gap-3 ${round ? "grid-cols-3 sm:grid-cols-6" : "grid-cols-2 sm:grid-cols-4"}`} role="group" aria-label="Opciones">{list.map((p, n) => <button type="button" key={p} aria-label={`Opción ${n + 1}`} aria-pressed={d[key] === p} onClick={() => up({ [key]: p })} className={`relative overflow-hidden bg-surface outline-offset-4 aria-pressed:ring-4 aria-pressed:ring-brand-ink ${round ? "aspect-square rounded-full" : "aspect-video rounded-2xl"}`}><Photo p={p} alt="" sizes="220px" /></button>)}</div>;
  return (
    <main id="contenido" className="flex min-h-dvh flex-col">
      <header className="wrap flex h-[72px] items-center justify-between"><Link href="/"><Logo /></Link>{i < 8 && <Link href="/" className="icon-btn" aria-label="Salir"><X /></Link>}</header>
      <div className="h-1 bg-surface" role="progressbar" aria-label="Avance" aria-valuemin={1} aria-valuemax={total} aria-valuenow={at}><motion.div className="h-full bg-brand" animate={{ width: `${(at / total) * 100}%` }} /></div>
      <form className={`wrap flex-1 pb-36 pt-9 md:pt-14 ${i === 6 || i === 7 ? "max-w-[1120px]" : "max-w-[640px]"}`} onSubmit={(e) => { e.preventDefault(); void next(); }} noValidate id="alta">
        <AnimatePresence mode="wait"><motion.div key={i} initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }} transition={{ duration: 0.18 }}>
          <h1 ref={head} tabIndex={-1} className="h2 outline-none">{STEPS[i]}</h1><p className="mb-8 mt-3 text-lg text-muted">{real && i === 5 ? "Lo usamos para verificar que sos vos. Si no tenés Kick, poné otra red." : real && i === 8 ? "Compartí tu enlace y entrá a tu panel para verificar tu canal." : SUBS[i]}</p>
          {i === 0 && <div className="grid gap-5"><div><label className="label" htmlFor="ce">Email</label><input id="ce" type="email" autoComplete="email" className="field" value={d.email} onChange={(e) => up({ email: e.target.value })} /></div><div><label className="label" htmlFor="cp">Contraseña</label><input id="cp" type="password" autoComplete="new-password" className="field" value={d.password} onChange={(e) => up({ password: e.target.value })} /><p className="hint mt-1.5">Al menos 8 caracteres.{real ? " Guardala: todavía no se puede recuperar desde la app." : " Es una demo: no uses una contraseña de otro sitio."}</p></div>{real && <label className="flex min-h-12 items-start gap-3"><input type="checkbox" className="mt-1 size-5 shrink-0 accent-brand" checked={d.adult} onChange={(e) => up({ adult: e.target.checked })} /><span>Soy mayor de 18 años y acepto los <Link href="/legales" target="_blank" className="text-brand-ink underline">términos y la privacidad</Link>.</span></label>}</div>}
          {i === 1 && <div className="grid gap-5"><div><label className="label" htmlFor="cn">Nombre público</label><input id="cn" maxLength={40} className="field" value={d.name} onChange={(e) => up({ name: e.target.value })} /></div><div><label className="label" htmlFor="ch">Usuario</label><div className="field flex items-center gap-0 focus-within:border-brand-ink"><span className="shrink-0 text-muted">{real ? "@" : `${brand.domain}/`}</span><input id="ch" maxLength={20} autoCapitalize="none" spellCheck={false} className="w-full bg-transparent outline-none" value={d.handle} onChange={(e) => up({ handle: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") })} />{free && <Check className="text-ok" aria-label="Disponible" />}</div><p className={`mt-1.5 text-sm ${free === false ? "text-bad" : "text-muted"}`} aria-live="polite">{free ? "Está disponible." : free === false ? "Ya está en uso. Probá con otro." : "De 3 a 20 letras, números o guion bajo."}</p></div></div>}
          {i === 2 && <div className="grid gap-8"><div className="flex items-center gap-6"><Avatar p={d.avatar} name={d.name || "perfil"} size={120} /><UploadBtn max={640} done={(avatar) => up({ avatar })}><Camera size={19} />Subir una foto</UploadBtn></div><div><p className="label">O empezá con una de estas</p>{pick(avatars, "avatar", true)}</div></div>}
          {i === 3 && <div className="grid gap-8"><div className="relative aspect-[2.4] overflow-hidden rounded-[26px]"><Photo p={d.cover} alt="Vista previa de tu portada" sizes="640px" /><span className="absolute bottom-4 left-4"><Avatar p={d.avatar} name={d.name || "perfil"} size={72} className="ring-4 ring-white" /></span></div><UploadBtn max={1600} done={(cover) => up({ cover })}><Camera size={19} />Subir una portada</UploadBtn>{pick(covers, "cover", false)}</div>}
          {i === 4 && <div className="grid gap-6"><fieldset><legend className="label">¿De qué va tu contenido?</legend><div className="flex flex-wrap gap-2">{NICHES.map((n) => <label key={n} className="chip"><input type="radio" name="rubro" className="sr-only" checked={d.niche === n} onChange={() => up({ niche: n })} />{n}</label>)}</div></fieldset><div><label className="label" htmlFor="cb">Biografía</label><textarea id="cb" rows={4} maxLength={280} className="field" value={d.bio} onChange={(e) => up({ bio: e.target.value })} placeholder="Qué hacés y cuándo transmitís" /><p className="hint mt-1.5">{d.bio.length}/280. No escribas tu dirección ni tu teléfono.</p></div></div>}
          {i === 5 && <div className="grid gap-4"><div><label className="label" htmlFor="r-kick">Tu usuario de Kick</label><div className="field flex items-center focus-within:border-brand-ink"><span className="shrink-0 text-muted">kick.com/</span><input id="r-kick" className="w-full bg-transparent outline-none" autoCapitalize="none" spellCheck={false} value={d.socials.kick ?? ""} onChange={(e) => up({ socials: { ...d.socials, kick: e.target.value } })} /></div></div><h2 className="mt-5 text-lg">Otras redes, si querés sumarlas</h2>{SOCIALS.filter((k) => k !== "kick").map((k) => <div key={k} className="grid items-center gap-2 sm:grid-cols-[120px_1fr]"><label htmlFor={`r-${k}`} className="font-semibold">{NAMES[k]}</label><input id={`r-${k}`} className="field" autoCapitalize="none" placeholder="tu_usuario" value={d.socials[k] ?? ""} onChange={(e) => up({ socials: { ...d.socials, [k]: e.target.value } })} /></div>)}</div>}
          {i === 6 && <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">{products.map((p) => { const sel = d.products.includes(p.id); return <button type="button" key={p.id} aria-pressed={sel} onClick={() => up({ products: sel ? d.products.filter((x) => x !== p.id) : [...d.products, p.id] })} className="text-left"><span className={`relative block aspect-square overflow-hidden rounded-[20px] ${sel ? "ring-4 ring-brand-ink" : ""}`}><Photo p={p.photo} alt="" sizes="(max-width: 640px) 50vw, 210px" />{sel && <span className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-brand text-onbrand"><Check size={19} /></span>}</span><span className="mt-2 block font-semibold leading-snug">{p.name}</span><span className="text-muted">{ars(p.price)}</span></button>; })}</div>}
          {i === 7 && <PointMap points={points} value={d.pointId} set={(pointId) => up({ pointId })} />}
          {i === 8 && <div className="grid gap-6"><Mascot size={190} className="mx-auto -mb-2" /><div className="panel"><ShareBody c={{ handle: d.handle, name: d.name, bio: d.bio, avatar: d.avatar, cover: d.cover, accent: "#53FC18", niche: d.niche, socials: d.socials, demo: false }} /></div><div className="grid gap-3 sm:grid-cols-2"><button type="button" className="btn btn-main" onClick={() => { router.push("/panel"); router.refresh(); }}>Ir a mi panel</button><Link href={`/${d.handle}`} className="btn btn-line">Ver mi perfil</Link></div></div>}
        </motion.div></AnimatePresence>
      </form>
      {i < 8 && <div className="fixed inset-x-0 bottom-0 border-t bg-bg pb-[env(safe-area-inset-bottom)]"><div className="wrap max-w-[1120px] py-4">{err && <p role="alert" className="mb-3 font-medium text-bad">{err}</p>}<div className="flex items-center gap-3">{i > 0 && <button type="button" className="btn btn-line" onClick={() => { setErr(""); setI(i - 1); }}><ArrowLeft size={19} />Atrás</button>}<button form="alta" className="btn btn-main ml-auto min-w-40 flex-1 sm:flex-none" disabled={busy}>{busy && <LoaderCircle size={19} className="animate-spin" />}{i === (real ? 5 : 7) ? "Crear mi Regaloot" : i === 6 && d.products.length ? `Seguir con ${d.products.length}` : "Continuar"}</button></div></div></div>}
    </main>
  );
}
