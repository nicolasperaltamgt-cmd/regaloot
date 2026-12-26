import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { DB } from "@/domain/types";
import type { Ctx } from "@/domain/engine";
import { CloudStore, cloudOn } from "./cloud";
import { demoMode } from "./mode";
import { blank, seed, VERSION } from "./seed";

/**
 * Puerto de datos. La demo usa un archivo JSON en el servidor; para producción se implementa
 * esta misma interfaz sobre Supabase (ver docs/ARQUITECTURA.md y supabase/schema.sql).
 */
export interface Store {
  read(): Promise<DB>;
  /** Transacción: si `fn` lanza, no se guarda nada. */
  mutate<T>(fn: (db: DB, ctx: Ctx) => T): Promise<T>;
  /** Contenido de una foto, en base64. */
  photo(id: string): Promise<string>;
  reset(): Promise<void>;
}

const dir = process.env.REGALOOT_DATA_DIR || path.join(process.cwd(), ".data");
const file = path.join(dir, demoMode ? "demo.json" : "real.json");
export const ctx = (): Ctx => ({ now: Date.now(), id: () => randomUUID().slice(0, 18), code: () => String(randomInt(100000, 1000000)) });

class JsonStore implements Store {
  private db: DB | null = null;
  private save(db: DB) {
    if (!demoMode) { mkdirSync(dir, { recursive: true }); writeFileSync(file + ".tmp", JSON.stringify(db)); renameSync(file + ".tmp", file); this.db = db; return; } // Con datos reales, si no se puede guardar, falla.
    this.db = db;
    try { mkdirSync(dir, { recursive: true }); writeFileSync(file + ".tmp", JSON.stringify(db)); renameSync(file + ".tmp", file); } catch { /* disco de solo lectura: sigue en memoria */ }
  }
  private get() {
    if (!this.db && !demoMode) { // Los datos reales nunca se regeneran: si el archivo está roto, error.
      if (existsSync(file)) this.db = JSON.parse(readFileSync(file, "utf8")) as DB; else this.save(blank(Date.now()));
    }
    if (!this.db) {
      try { const d = JSON.parse(readFileSync(file, "utf8")) as DB; if (d.v === VERSION) this.db = d; } catch { /* primera vez */ }
      if (!this.db) this.save(seed(Date.now()));
    }
    this.db!.asks ??= []; this.db!.gifts ??= []; this.db!.checks ??= [];
    return this.db!;
  }
  async read() { return this.get(); }
  async photo(id: string) { return this.get().media.find((m) => m.id === id)?.data ?? ""; }
  async mutate<T>(fn: (db: DB, ctx: Ctx) => T) {
    const draft = structuredClone(this.get());
    const out = fn(draft, ctx());
    this.save(draft);
    return out;
  }
  async reset() { if (demoMode) this.save(seed(Date.now())); }
}
/** La demo siempre usa el archivo. La versión real usa la base online si está configurada. */
function open(): Store {
  if (demoMode || !cloudOn) {
    if (!demoMode && (process.env.NETLIFY || process.env.RENDER)) throw new Error("Falta configurar la base de datos.");
    return new JsonStore();
  }
  const c = new CloudStore();
  return { read: () => c.read(), photo: (id) => c.photo(id), mutate: (fn) => c.mutate(fn, ctx), reset: async () => {} };
}
const g = globalThis as { __regaloot?: Store };
export const store: Store = (g.__regaloot ??= open());
