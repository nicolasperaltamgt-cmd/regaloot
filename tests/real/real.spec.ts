import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
test.describe.configure({ mode: "serial" });
const errs: string[] = [];
const watch = (p: Page) => { p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/status of (404|403)/.test(m.text())) errs.push(m.text()); }); };
test.beforeEach(({ page }) => watch(page));
const login = async (p: Page, e: string, k: string) => { await p.goto("/ingresar"); await p.getByLabel("Email").fill(e); await p.getByLabel("Contraseña").fill(k); await p.getByRole("button", { name: "Ingresar" }).click(); await p.waitForURL((u) => u.pathname !== "/ingresar"); };
const pedir = async (p: Page, who: string, item: string) => { await p.goto(`/pedir?u=${who}`); await p.getByLabel("¿Qué le regalarías?").fill(item); await p.getByRole("button", { name: "Enviar pedido" }).click(); };

test("no queda nada inventado a la vista", async ({ page, request }) => {
  for (const u of ["/", "/pedir", "/explorar", "/explorar?ver=regalos", "/marcas", "/ayuda", "/legales", "/crear", "/ingresar"]) { const r = await request.get(u); expect(r.status(), u).toBe(200); expect(await r.text(), u).not.toMatch(/Luna Vera|lunavera|Tute|Respawn|Santi te|ficticio|simulad|demostración|Perfil de ejemplo|Punto Norte/i); }
  for (const u of ["/lunavera", "/producto/auris", "/lunavera/regalar/auris", "/presentacion", "/api/creadores/lunavera"]) expect((await request.get(u)).status(), u).toBe(404);
  await page.goto("/ingresar"); await expect(page.getByText("Cuentas de demostración")).toHaveCount(0);
});
test("recorrido real: fan pide, streamer se suma, acepta y se verifica", async ({ page, browser, baseURL }) => {
  test.setTimeout(120_000); const nuevo = async () => { const p = await (await browser.newContext({ baseURL, locale: "es-AR" })).newPage(); watch(p); return p; };
  await pedir(page, "canalpepe", "Teclado HyperX"); await expect(page.getByText("Pedido enviado")).toBeVisible(); await expect(page.getByRole("button", { name: "Copiar mensaje para avisarle" })).toBeVisible();
  await pedir(page, "canalpepe", "teclado hyperx"); await expect(page.locator("form [role=alert]")).toContainText("Ya se lo pediste");
  const fan2 = await nuevo(); await pedir(fan2, "canalpepe", "Teclado hyperx"); await expect(fan2.getByText("Ya son 2 personas")).toBeVisible();
  const s = await nuevo(); await s.goto("/crear?u=canalpepe"); const sigue = () => s.getByRole("button", { name: "Continuar" }).click();
  await s.getByLabel("Email").fill("pepe@prueba.test"); await s.getByLabel("Contraseña").fill("prueba-pepe-1"); await sigue(); await expect(s.locator("[role=alert]").filter({ hasText: "mayor de 18" })).toBeVisible(); await s.getByRole("checkbox").check(); await sigue();
  await s.getByLabel("Nombre público").fill("Pepe"); await sigue(); await expect(s.getByRole("heading", { name: "Sumá una foto de perfil" })).toBeVisible(); await sigue(); await expect(s.getByRole("heading", { name: "Elegí tu portada" })).toBeVisible(); await sigue(); await expect(s.getByRole("heading", { name: "Contá quién sos" })).toBeVisible(); await sigue();
  await expect(s.getByLabel("Tu usuario de Kick")).toHaveValue("canalpepe"); await s.getByRole("button", { name: "Crear mi Regaloot" }).click(); await expect(s.getByRole("heading", { name: "Tu Regaloot está listo" })).toBeVisible(); await s.getByRole("button", { name: "Ir a mi panel" }).click();
  const code = await s.getByTestId("codigo-canal").innerText(); expect(code).toMatch(/^RG-\d{6}$/); await s.goto("/panel/wishlist"); await s.getByRole("button", { name: "Lo quiero: Teclado HyperX" }).click(); await expect(s.getByRole("button", { name: "Quitar Teclado HyperX" })).toBeVisible();
  await s.getByLabel("Producto para tu lista").fill("Silla gamer"); await s.getByRole("button", { name: "Agregar" }).click(); await expect(s.getByRole("button", { name: "Quitar Silla gamer" })).toBeVisible();
  const f = await nuevo(); await f.goto("/canalpepe"); await expect(f.getByText("Canal sin verificar")).toBeVisible(); await expect(f.getByText("Teclado HyperX")).toBeVisible(); await expect(f.getByText("Silla gamer")).toBeVisible(); const h = await f.content(); expect(h).not.toContain(code); expect(h).not.toContain("pepe@prueba.test");
  await f.getByRole("button", { name: "Yo también le regalaría Teclado HyperX" }).click(); await expect(f.getByText("3 personas lo pidieron")).toBeVisible();
  await f.goto("/explorar"); await expect(f.getByText("Todavía no hay streamers")).toBeVisible();
  const a = await nuevo(); await login(a, "admin@prueba.test", "prueba-admin-123"); await a.goto("/admin/pedidos"); await expect(a.locator("main")).toContainText("Teclado HyperX"); await a.goto("/admin/usuarios"); await expect(a.getByTestId("codigo-canal")).toHaveText(code); await a.getByRole("button", { name: "Aprobar canal" }).click(); await a.getByRole("button", { name: "Sí, confirmar" }).click(); await expect(a.getByText("Sin verificar")).toHaveCount(0);
  await f.reload(); await expect(f.getByRole("link", { name: /Pepe/ })).toBeVisible(); await f.goto("/canalpepe"); await expect(f.getByText("Canal sin verificar")).toHaveCount(0);
  await s.goto("/panel"); await expect(s.getByText("Verificamos tu canal")).toBeVisible(); await expect(s.getByTestId("codigo-canal")).toHaveCount(0); for (const u of ["/panel/punto", "/panel/regalos", "/admin"]) { await s.goto(u); await expect(s).toHaveURL(/\/panel$/); }
});
test("se ve bien en celular y es accesible", async ({ page }) => {
  test.setTimeout(120_000); await page.setViewportSize({ width: 390, height: 844 }); await page.emulateMedia({ reducedMotion: "reduce" }); const bad: string[] = [];
  const look = async (u: string) => { await page.goto(u); await page.waitForTimeout(500); if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) bad.push(`${u}: se desborda`); for (const v of (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze()).violations) bad.push(`${u}: ${v.id} ${v.nodes.slice(0, 2).map((n) => n.html.slice(0, 120)).join(" | ")}`); await page.screenshot({ path: `.data/capturas-real/${u.replace(/\W+/g, "_") || "inicio"}.png`, fullPage: true }); };
  for (const u of ["/", "/pedir", "/explorar", "/canalpepe", "/marcas", "/ayuda", "/legales", "/crear"]) await look(u);
  await login(page, "pepe@prueba.test", "prueba-pepe-1"); for (const u of ["/panel", "/panel/wishlist", "/panel/perfil"]) await look(u); await page.context().clearCookies(); await login(page, "admin@prueba.test", "prueba-admin-123"); for (const u of ["/admin", "/admin/usuarios", "/admin/pedidos"]) await look(u); expect(bad).toEqual([]);
});
test("el streamer borra su cuenta con todos sus datos", async ({ page, baseURL }) => { await login(page, "pepe@prueba.test", "prueba-pepe-1"); await page.goto("/panel/perfil"); await page.getByRole("button", { name: "Borrar mi cuenta" }).click(); await page.getByLabel("Tu contraseña").fill("prueba-pepe-1"); await page.getByRole("button", { name: "Borrar todo" }).click(); await expect(page).toHaveURL(`${baseURL}/`); expect((await page.request.get("/canalpepe")).status()).toBe(404); });
test.afterAll(() => expect(errs).toEqual([]));
