"use client";
import qrcode from "qrcode-generator";
import { useEffect, useState } from "react";
import { Download, QrCode, Share2 } from "lucide-react";
import { brand } from "@/config/brand";
import type { PublicCreator } from "@/domain/views";
import { src } from "@/config/photo";
import { CopyBtn, Modal, toast } from "./ui";

export function Qr({ text, size = 200 }: { text: string; size?: number }) {
  if (!text) return <span className="skeleton block" style={{ width: size, height: size }} />;
  const q = qrcode(0, "M"); q.addData(text); q.make();
  const n = q.getModuleCount(); let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 3} ${y + 3}h1v1h-1z`;
  return <svg role="img" aria-label="Código QR del perfil" width={size} height={size} viewBox={`0 0 ${n + 6} ${n + 6}`} shapeRendering="crispEdges" className="rounded-2xl"><path fill="#fff" d={`M0 0h${n + 6}v${n + 6}H0z`} /><path d={d} fill="#0b0b10" /></svg>;
}
export function useUrl(path: string) { const [u, set] = useState(""); useEffect(() => set(location.origin + path), [path]); return u; }

const load = (u: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.crossOrigin = "anonymous"; i.src = u; });
/** Tarjeta vertical (1080 × 1920) para historias. Solo usa datos públicos. */
async function card(c: PublicCreator, url: string) {
  await document.fonts.ready;
  const cv = document.createElement("canvas"), x = cv.getContext("2d")!; cv.width = 1080; cv.height = 1920;
  const [bg, av] = await Promise.all([load(src(c.cover)), load(src(c.avatar))]);
  const cover = (i: HTMLImageElement, X: number, Y: number, W: number, H: number) => { const k = Math.max(W / i.width, H / i.height); x.drawImage(i, (i.width - W / k) / 2, (i.height - H / k) / 2, W / k, H / k, X, Y, W, H); };
  const font = getComputedStyle(document.querySelector("h1")!).fontFamily;
  x.fillStyle = brand.dark; x.fillRect(0, 0, 1080, 1920); cover(bg, 0, 0, 1080, 900);
  x.save(); x.beginPath(); x.arc(540, 900, 180, 0, 7); x.fillStyle = "#fff"; x.fill(); x.beginPath(); x.arc(540, 900, 168, 0, 7); x.clip(); cover(av, 372, 732, 336, 336); x.restore();
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = `800 104px ${font}`; x.fillText(c.name, 540, 1210, 960);
  x.font = `600 48px ${font}`; x.fillText("Mirá mi lista de regalos", 540, 1290);
  const q = qrcode(0, "M"); q.addData(url); q.make(); const n = q.getModuleCount(), s = Math.floor(320 / n), o = 540 - (n * s) / 2;
  x.beginPath(); x.roundRect(o - 28, 1350, n * s + 56, n * s + 56, 32); x.fill(); x.fillStyle = brand.dark;
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) x.fillRect(o + b * s, 1378 + a * s, s, s);
  x.fillStyle = "#fff"; x.font = `700 46px ${font}`; x.fillText(c.demo ? `${brand.domain}/${c.handle}` : url.replace(/^https?:\/\//, ""), 540, 1840, 1000);
  const a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = `regaloot-${c.handle}.png`; a.click();
}
export function ShareBody({ c }: { c: PublicCreator }) {
  const url = useUrl(`/${c.handle}`), [busy, set] = useState(false);
  return <div className="grid justify-items-center gap-5 text-center"><Qr text={url} /><p className="break-all font-semibold">{c.demo ? `${brand.domain}/${c.handle}` : url.replace(/^https?:\/\//, "")}</p><div className="grid w-full gap-3 sm:grid-cols-2"><CopyBtn text={url} className="btn btn-main">Copiar enlace</CopyBtn><button className="btn btn-line" disabled={busy} onClick={async () => { set(true); try { await card(c, url); toast("Tarjeta descargada."); } catch { toast("No pudimos armar la tarjeta. Probá de nuevo.", true); } set(false); }}><Download size={18} />{busy ? "Armando…" : "Bajar tarjeta"}</button></div></div>;
}
export function ShareBtn({ c }: { c: PublicCreator }) {
  const [open, set] = useState(false), url = useUrl(`/${c.handle}`);
  return <><button className="btn btn-line btn-sm" onClick={async () => { if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ title: c.name, url }); return; } catch (e) { if ((e as Error).name === "AbortError") return; } } set(true); }}><Share2 size={18} />Compartir</button><button className="icon-btn border-[1.5px]" aria-label="Ver código QR" onClick={() => set(true)}><QrCode size={20} /></button><Modal open={open} close={() => set(false)} title={`Compartí a ${c.name}`}><ShareBody c={c} /></Modal></>;
}
