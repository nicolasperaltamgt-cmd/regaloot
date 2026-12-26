import { defineConfig } from "@playwright/test";
import real from "./playwright.real.config";
// El mismo recorrido real, pero guardando en la base online (imitada).
const w = real.webServer as { env: Record<string, string> } & object;
export default defineConfig({ ...real, use: { ...real.use, baseURL: "http://localhost:3214" }, outputDir: ".data/pruebas-nube", webServer: [
  { command: "node tests/nube.mjs 3292", url: "http://localhost:3292/", reuseExistingServer: false },
  { ...w, command: "npx next start -p 3214", url: "http://localhost:3214/api/salud", env: { ...w.env, SUPABASE_URL: "http://localhost:3292", SUPABASE_SECRET_KEY: "sb_secret_prueba", REGALOOT_DATA_DIR: ".data/e2e-nube-no-usar" }, reuseExistingServer: false, timeout: 60_000 },
] });
