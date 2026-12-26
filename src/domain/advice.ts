import { quote } from "./engine";
import type { Cat, DB } from "./types";
import { publicProfile } from "./views";
/** Consejos de la mascota. Son reglas propias sobre datos públicos del perfil: no usa una IA externa ni manda datos a nadie. */
export const TASTES = { sorpresa: "Sorprendeme", stream: "Para su stream", disfrutar: "Para disfrutar" } as const;
export type Taste = keyof typeof TASTES;
export const BUDGETS = [[50000, "Hasta $ 50.000"], [120000, "Hasta $ 120.000"], [0, "Sin límite"]] as const;
const STREAM: Cat[] = ["Tecnología", "Gaming", "Audio", "Setup", "Accesorios"];
const FIT: Record<string, [Cat[], string]> = { Gaming: [["Gaming", "Setup"], "sus partidas"], Fútbol: [["Fútbol", "Deportes"], "alguien que vive el fútbol"], Música: [["Audio"], "su música"], Entretenimiento: [["Accesorios", "Indumentaria"], "sus directos"], Lifestyle: [["Lifestyle", "Deportes", "Alimentos"], "su contenido"] };
export type Pick = { productId: string; name: string; photo: string; total: number; why: string };
export type Advice = { handle: string; name: string; text: string; picks: Pick[] };

export function advise(db: DB, handle: string, budget: number, taste: Taste): Advice | null {
  const p = publicProfile(db, handle); if (!p) return null;
  const name = p.creator.name, first = name.split(" ")[0], [fits, forWhat] = FIT[p.creator.niche] ?? [[], ""];
  const all = (p.canReceive ? p.wishes : []).filter((w) => w.left > 0 && w.stock).flatMap((w) => { const q = quote(db, handle, w.productId); return q.margin < 0 && !db.finance.allowNegative ? [] : [{ w, total: q.costs.total }]; });
  if (!all.length) return { handle, name, text: `${first} no tiene regalos disponibles ahora. Volvé en unos días y te ayudo a elegir.`, picks: [] };
  const onBudget = all.filter((x) => !budget || x.total <= budget), pool = onBudget.length ? onBudget : [...all].sort((a, b) => a.total - b.total).slice(0, 1);
  const wanted = (c: Cat) => taste === "sorpresa" || STREAM.includes(c) === (taste === "stream"), match = pool.some((x) => wanted(x.w.cat));
  // El patrocinio se informa, pero no suma puntos: ninguna marca compra un lugar en el consejo.
  const score = (x: (typeof pool)[number]) => (wanted(x.w.cat) ? 10 : 0) + (x.w.note ? 4 : 0) + (x.w.featured ? 3 : 0) + (fits.includes(x.w.cat) ? 2 : 0);
  const picks = [...pool].sort((a, b) => score(b) - score(a) || a.total - b.total).slice(0, 3).map(({ w, total }) => ({ productId: w.productId, name: w.name, photo: w.photo, total, why: [w.note ? `Lo explica en su lista: «${w.note}»` : w.featured ? "Lo destacó en su lista." : fits.includes(w.cat) ? `Va bien para ${forWhat}.` : "Está en su lista.", w.sponsor ? `${w.sponsor.brand} paga el ${w.sponsor.pct} % (patrocinado).` : ""].filter(Boolean).join(" ") }));
  const best = picks[0].name;
  const text = !onBudget.length ? `Con ese presupuesto no llego a nada de su lista. Lo más accesible para ${first} es esto:` : !match ? `De ese estilo no le queda nada libre. Igual, a ${first} le regalaría esto:` : taste === "stream" ? `Para el stream de ${first} yo iría por ${best}.` : taste === "disfrutar" ? `Para que ${first} disfrute fuera de cámara, ${best}.` : `Para ${first}, yo elijo esto: ${best.toLowerCase()}.`;
  return { handle, name, text, picks };
}
