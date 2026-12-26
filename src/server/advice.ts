"use server";
import { z } from "zod";
import { advise, type Advice } from "@/domain/advice";
import { ip, limited } from "./auth";
import { store } from "./store";
const schema = z.object({ handle: z.string().max(40), budget: z.number().int().min(0).max(10_000_000), taste: z.enum(["sorpresa", "stream", "disfrutar"]) });
/** Consulta pública, de solo lectura. Si más adelante se conecta una IA, reemplaza a `advise` acá. */
export async function askMascot(input: unknown): Promise<{ ok: true; data: Advice } | { ok: false; error: string }> {
  if (await limited(`consejo:${await ip()}`, 60)) return { ok: false, error: "Demasiadas consultas seguidas. Esperá un minuto." };
  const p = schema.safeParse(input), a = p.success ? advise((await store.read()), p.data.handle, p.data.budget, p.data.taste) : null;
  return a ? { ok: true, data: a } : { ok: false, error: "No encontramos a ese streamer." };
}
