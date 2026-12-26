// Imita las funciones de supabase/regaloot.sql para probar la app sin una base real. El SQL se prueba aparte, en Supabase.
import http from "node:http";
export function nube(port) {
  let v = 0; const rows = new Map(), hits = new Map(), stats = { choques: 0 };
  const fns = {
    rg_leer: ({ desde }) => ({ version: v, filas: [...rows.values()].filter((r) => r.v > desde && (desde > 0 || r.d)).sort((a, b) => a.n - b.n).map(({ t, i, n, d }) => { if (t === "media" && d) { const { data: _, ...x } = d; d = x; } return { t, i, n, d }; }) }),
    rg_guardar: ({ base, cambios }) => { if (base !== v) { stats.choques++; return null; } v++; for (const c of cambios) { const k = `${c.t}:${c.i}`, o = rows.get(k); rows.set(k, { t: c.t, i: c.i, n: o?.n ?? v, v, d: c.t === "media" && c.d ? { ...o?.d, ...c.d } : c.d }); } return v; },
    rg_foto: ({ foto }) => rows.get(`media:${foto}`)?.d?.data ?? null,
    rg_limite: ({ k, maximo, ms }) => { const o = hits.get(k), now = Date.now(), x = !o || now - o.t > ms ? { t: now, n: 1 } : { t: o.t, n: o.n + 1 }; hits.set(k, x); return x.n > maximo; },
  };
  const s = http.createServer((q, r) => { let b = ""; q.on("data", (x) => (b += x)); q.on("end", () => setTimeout(() => { if (q.url === "/") return r.end("ok"); if (q.headers.apikey !== "sb_secret_prueba") { r.statusCode = 401; return r.end(); } r.setHeader("content-type", "application/json"); r.end(JSON.stringify(fns[q.url.split("/").pop()](JSON.parse(b)))); }, 8)); });
  return new Promise((ok) => s.listen(port, () => ok({ close: () => s.close(), stats, rows })));
}
if (process.argv[2]) await nube(+process.argv[2]);
