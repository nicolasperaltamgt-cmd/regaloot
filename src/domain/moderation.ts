const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const insults = ["idiota", "pelotudo", "pelotuda", "imbecil", "forro", "forra", "puta", "puto", "mogolico", "matate", "te voy a matar", "te voy a encontrar"];
const probes = ["donde vivis", "tu direccion", "tu domicilio", "tu casa queda", "en que barrio", "se donde vivis", "pasame tu numero", "tu telefono", "nos juntamos", "donde retiras"];

/** Devuelve el motivo si el mensaje tiene que pasar por revisión, o null si está limpio. */
export function moderate(text: string): string | null {
  const t = ` ${fold(text).replace(/[^\p{L}\p{N}@.+\s-]/gu, " ").replace(/\s+/g, " ")} `;
  if (probes.some((p) => t.includes(p))) return "Pide información privada";
  if (insults.some((w) => t.includes(` ${w} `))) return "Lenguaje agresivo";
  if (/[\w.+-]+@[\w-]+\.\w+/.test(t) || /(\d[\s.-]?){8,}/.test(t) || /https?|www\./.test(t)) return "Contiene datos de contacto o enlaces";
  return null;
}
