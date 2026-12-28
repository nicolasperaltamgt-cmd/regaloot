import Image from "next/image";
import { brand } from "@/config/brand";
import { mark, MARK_BOX, word, WORD_BOX } from "@/config/logo-art";
export const Mark = ({ size = 40 }: { size?: number }) => <svg width={size} height={size} viewBox={MARK_BOX} aria-hidden dangerouslySetInnerHTML={{ __html: mark("var(--logo)", "var(--logo-side)") }} />;
/** Para usar otro archivo, escribí su ruta en config/brand.ts (logoSrc). */
export const Logo = () => <span className="inline-flex items-center gap-2" role="img" aria-label={`${brand.name} ${brand.stage}`.trim()}>{brand.logoSrc
  ? <Image src={brand.logoSrc} alt="" width={140} height={32} className="h-8 w-auto" />
  : <><Mark size={46} /><svg height={33} viewBox={WORD_BOX} className="mt-1 w-[126px]" aria-hidden dangerouslySetInnerHTML={{ __html: word("var(--ink)", "var(--brand-ink)") }} /></>}{brand.stage && <span className="mt-1 rounded-md border border-brand-ink px-1.5 py-px text-[12px] font-bold leading-[1.35] text-brand-ink">{brand.stage}</span>}</span>;
/** El logo en grande para la portada: colores planos y letra recta. El tamaño sale de `--logo-h` en globals.css. */
export const HeroLogo = () => <span className="hero-logo font-display" role="img" aria-label={brand.name}><svg viewBox={MARK_BOX} aria-hidden dangerouslySetInnerHTML={{ __html: mark("var(--logo)", "var(--logo-side)") }} /><span aria-hidden>{brand.name}</span></span>;
