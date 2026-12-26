import { defineConfig } from "@playwright/test";
// Usa el Chrome instalado y una base propia: no toca los datos de la demo.
const dir = `.data/e2e/${process.env.RG_RUN ??= String(Date.now())}`;
export default defineConfig({
  testDir: "tests/e2e", workers: 3, fullyParallel: true, timeout: 45_000, expect: { timeout: 10_000 }, reporter: "list", outputDir: ".data/pruebas",
  use: { baseURL: "http://localhost:3211", channel: "chrome", locale: "es-AR", screenshot: "only-on-failure" },
  webServer: { command: "npx next start -p 3211", url: "http://localhost:3211/api/salud", env: { REGALOOT_DATA_DIR: dir, DEMO_MODE: "true" }, reuseExistingServer: false, timeout: 60_000 },
});
