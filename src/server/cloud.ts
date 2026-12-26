import type { DB } from "@/domain/types";
import type { Ctx } from "@/domain/engine";
import { blank } from "./seed";

/** Base online (Supabase, ver supabase/regaloot.sql). Cada servidor guarda una copia y pide solo los cambios. */
const url = process.env.SUPABASE_URL?.trim().replace(/\/(rest\/v1\/?)?$/, ""), key = process.env.SUPABASE_SECRET_KEY?.trim();
export const cloudOn = !!url && !!key;
export async function rpc<T>(fn: string, body: object): Promise<T> {
  const h: Record<string, string> = { apikey: key!, "content-type": "application/json" };
  if (!key!.startsWith("sb_")) h.authorization = `Bearer ${key}`; // Las claves viejas son un token; las nuevas van solo en apikey.
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: "POST", headers: h, body: JSON.stringify(body), cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`Base de datos: ${fn} respondió ${r.status}`);
  return (await r.json()) as T;
}
const KINDS = ["users", "creators", "asks", "gifts", "leads", "reports", "notices", "audit", "media", "merchants", "products", "checks"] as const;
type Kind = (typeof KINDS)[number];
type Row = { t: Kind; i: string; n: number; d: Record<string, unknown> | null };
const idOf = (k: Kind, x: object) => (k === "creators" ? (x as { handle: string }).handle : (x as { id: string }).id);
type State = { version: number; rows: Map<string, Row>; text: Map<string, string>; db: DB };

function build(rows: Map<string, Row>): DB {
  const db = blank(0), all = [...rows.values()];
  for (const k of KINDS) {
    const l = all.filter((r) => r.t === k).sort((a, b) => a.n - b.n).map((r) => (k === "media" ? { ...r.d, data: "" } : r.d));
    if (l.length && "at" in l[0]!) l.reverse().sort((a, b) => Number(b!.at) - Number(a!.at)); // Lo más nuevo primero, como al agregarlo.
    (db as unknown as Record<string, unknown>)[k] = l;
  }
  return db;
}
export class CloudStore {
  private s: State = { version: 0, rows: new Map(), text: new Map(), db: blank(0) };
  private pending: Promise<State> | null = null;
  private apply(version: number, rows: Row[]) {
    if (version <= this.s.version) return this.s;
    const next = new Map(this.s.rows), text = new Map(this.s.text);
    for (const r of rows) { const k = `${r.t}:${r.i}`; if (r.d) { next.set(k, r); text.set(k, JSON.stringify(sorted(r.d))); } else { next.delete(k); text.delete(k); } }
    return (this.s = { version, rows: next, text, db: build(next) });
  }
  private async pull() { const r = await rpc<{ version: number; filas: Row[] }>("rg_leer", { desde: this.s.version }); return this.apply(r.version, r.filas); }
  private sync() { return (this.pending ??= this.pull().finally(() => { this.pending = null; })); }
  async read() { return (await this.sync()).db; }
  async photo(id: string) { return (await rpc<string | null>("rg_foto", { foto: id })) ?? ""; }
  async mutate<T>(fn: (db: DB, ctx: Ctx) => T, ctx: () => Ctx): Promise<T> {
    let s = this.s.version ? this.s : await this.pull();
    for (let n = 0; n < 12; n++) {
      const draft = structuredClone(s.db); let out: T;
      // Con la copia local puede faltar algo reciente: antes de dar un error se repite con los datos al día.
      try { out = fn(draft, ctx()); } catch (e) { const now = await this.pull(); if (now.version === s.version) throw e; s = now; continue; }
      const cambios: { t: Kind; i: string; d: object | null }[] = [], seen = new Set<string>();
      for (const k of KINDS) for (const x of draft[k]) {
        const i = idOf(k, x), id = `${k}:${i}`; seen.add(id);
        let d: Record<string, unknown> = JSON.parse(JSON.stringify(x));
        const body = d.data; if (k === "media") { const { data: _, ...rest } = d; d = rest; }
        if (JSON.stringify(sorted(d)) !== s.text.get(id)) cambios.push({ t: k, i, d: k === "media" && body ? { ...d, data: body } : d });
      }
      for (const id of s.rows.keys()) if (!seen.has(id)) { const at = id.indexOf(":"); cambios.push({ t: id.slice(0, at) as Kind, i: id.slice(at + 1), d: null }); }
      if (!cambios.length) return out;
      const v = await rpc<number | null>("rg_guardar", { base: s.version, cambios });
      if (v) { await this.pull(); return out; }
      await new Promise((r) => setTimeout(r, Math.random() * 40 * (n + 1)));
      s = await this.pull();
    }
    throw new Error("Base de datos: demasiados cambios al mismo tiempo.");
  }
}
/** Postgres no conserva el orden de las claves: se comparan ordenadas. */
function sorted(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(sorted);
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, sorted(v)]));
  return x;
}
