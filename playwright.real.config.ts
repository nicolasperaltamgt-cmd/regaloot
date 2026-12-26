import { defineConfig } from "@playwright/test";
// Versión real, con base propia de prueba: no toca .data/real.json.
const dir = `.data/e2e-real/${process.env.RG_RUN ??= String(Date.now())}`;
export default defineConfig({
  testDir: "tests/real", workers: 1, timeout: 60_000, expect: { timeout: 10_000 }, reporter: "list", outputDir: ".data/pruebas-real",
  use: { baseURL: "http://localhost:3212", channel: "chrome", locale: "es-AR", screenshot: "only-on-failure" },
  webServer: { command: "npx next start -p 3212", url: "http://localhost:3212/api/salud", env: { REGALOOT_DATA_DIR: dir, DEMO_MODE: "false", SESSION_SECRET: "clave-solo-para-pruebas", ADMIN_EMAIL: "admin@prueba.test", ADMIN_PASSWORD: "prueba-admin-123" }, reuseExistingServer: false, timeout: 60_000 },
});
