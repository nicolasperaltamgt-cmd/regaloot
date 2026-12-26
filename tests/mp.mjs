// Mercado Pago de mentira para las pruebas: no mueve dinero ni sale de esta computadora.
import http from "node:http";
const prefs = new Map(), pays = new Map(), keys = new Set(); let n = 1000, down = false, calls = 0;
const port = +process.argv[2];
const json = (r, x, s = 200) => { r.statusCode = s; r.setHeader("content-type", "application/json"); r.end(JSON.stringify(x)); };
const nuevo = (g, extra = {}) => { const p = { id: ++n, external_reference: g.external_reference, status: "approved", transaction_amount: g.items[0].unit_price, currency_id: "ARS", live_mode: true, refunds: 0, ...extra }; pays.set(String(p.id), p); return p; };
http.createServer((q, r) => { let b = ""; q.on("data", (x) => (b += x)); q.on("end", () => {
  const u = new URL(q.url, "http://x"), p = u.pathname;
  if (p === "/" || p === "/favicon.ico") return r.end("ok");
  if (p === "/_caido") { down = u.searchParams.get("v") === "1"; return json(r, { down }); }
  if (p === "/_pago") { const g = [...prefs.values()].find((x) => x.external_reference === u.searchParams.get("ref")) ?? [...prefs.values()].at(-1); return json(r, nuevo(g, Object.fromEntries([...u.searchParams].filter(([k]) => k !== "ref").map(([k, v]) => [k, k === "transaction_amount" ? +v : k === "live_mode" ? v === "true" : v])))); }
  if (p === "/_estado") return json(r, { pays: [...pays.values()], prefs: [...prefs.values()], calls });
  if (p.startsWith("/pagar/")) { const id = p.split("/")[2], g = prefs.get(id), ok = u.searchParams.get("ok"); if (!ok) { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(`<!doctype html><title>Pago</title><h1>Pago de prueba</h1><p id="t">${g.items[0].title}: ${g.items[0].unit_price}</p><a href="?ok=si">Aprobar</a> <a href="?ok=no">Rechazar</a>`); } nuevo(g, ok === "si" ? {} : { status: "rejected" }); r.statusCode = 302; r.setHeader("location", g.back_urls.success + "?status=approved&payment_id=1"); return r.end(); }
  if (p === "/authorization") { r.statusCode = 302; r.setHeader("location", `${u.searchParams.get("redirect_uri")}?code=TG-prueba&state=${encodeURIComponent(u.searchParams.get("state"))}`); return r.end(); }
  if (p === "/oauth/token") { const x = JSON.parse(b); if (x.client_secret !== "secreto-prueba" || (x.grant_type === "authorization_code" && !x.code_verifier)) return json(r, {}, 400); return json(r, { access_token: "APP_USR-comercio", refresh_token: "TG-refresco", expires_in: 15552000, user_id: 777 }); }
  if (p === "/users/me") return json(r, { id: 1, tags: ["test_user"] });
  calls++;
  if (down) return json(r, {}, 503);
  if (!["Bearer APP_USR-prueba", "Bearer APP_USR-comercio"].includes(q.headers.authorization)) return json(r, {}, 401);
  if (p === "/checkout/preferences") { const g = { ...JSON.parse(b), seller: q.headers.authorization.slice(7) }, id = `pref${prefs.size + 1}`; prefs.set(id, g); return json(r, { id, init_point: `http://localhost:${port}/pagar/${id}` }, 201); }
  if (p === "/v1/payments/search") { const l = [...pays.values()].filter((x) => x.external_reference === u.searchParams.get("external_reference")); return json(r, { paging: { total: l.length }, results: l }); }
  const m = p.match(/^\/v1\/payments\/(\d+)(\/refunds)?$/), x = m && pays.get(m[1]);
  if (!x) return json(r, {}, 404);
  if (m[2]) { const k = q.headers["x-idempotency-key"]; if (!k) return json(r, {}, 400); if (!keys.has(k)) { keys.add(k); x.refunds++; x.status = "refunded"; } return json(r, { id: 1 }, 201); }
  return json(r, x);
}); }).listen(port);
