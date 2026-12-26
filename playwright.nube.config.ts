import { defineConfig } from "@playwright/test";
import real from "./playwright.real.config";
// El mismo recorrido real, pero guardando en la base online (imitada).
const w = (real.webServer as unknown[])[1] as { env: Record<string, string> } & object;
export default defineConfig({ ...real, metadata: { mp: "http://localhost:3295" }, use: { ...real.use, baseURL: "http://localhost:3214" }, outputDir: ".data/pruebas-nube", webServer: [
  { command: "node tests/mp.mjs 3295", url: "http://localhost:3295/", reuseExistingServer: false },
  { command: "node tests/nube.mjs 3292", url: "http://localhost:3292/", reuseExistingServer: false },
  { ...w, command: "npx next start -p 3214", url: "http://localhost:3214/api/salud", env: { ...w.env, SUPABASE_URL: "http://localhost:3292", SUPABASE_SECRET_KEY: "sb_secret_prueba", MP_API_URL: "http://localhost:3295", MP_AUTH_URL: "http://localhost:3295/authorization", NEXT_PUBLIC_SITE_URL: "http://localhost:3214", REGALOOT_DATA_DIR: ".data/e2e-nube-no-usar" }, reuseExistingServer: false, timeout: 60_000 },
] });
