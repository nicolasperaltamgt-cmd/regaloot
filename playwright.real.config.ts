import { defineConfig } from "@playwright/test";
// Versión real, con base propia de prueba: no toca .data/real.json.
const dir = `.data/e2e-real/${process.env.RG_RUN ??= String(Date.now())}`;
export default defineConfig({
  metadata: { mp: "http://localhost:3294" },
  testDir: "tests/real", workers: 1, timeout: 60_000, expect: { timeout: 10_000 }, reporter: "list", outputDir: ".data/pruebas-real",
  use: { baseURL: "http://localhost:3212", channel: "chrome", locale: "es-AR", screenshot: "only-on-failure" },
  webServer: [{ command: "node tests/mp.mjs 3294", url: "http://localhost:3294/", reuseExistingServer: false }, { command: "npx next start -p 3212", url: "http://localhost:3212/api/salud", env: { REGALOOT_DATA_DIR: dir, DEMO_MODE: "false", SESSION_SECRET: "clave-solo-para-pruebas", ADMIN_EMAIL: "admin@prueba.test", ADMIN_PASSWORD: "prueba-admin-123", MP_ACCESS_TOKEN: "APP_USR-prueba", LAUNCH_STAGE: "private_beta", MP_TEST_MODE: "true", MP_CLIENT_ID: "123", MP_CLIENT_SECRET: "secreto-prueba", MP_TOKEN_KEY: "clave-de-cifrado-solo-para-las-pruebas-000", MP_AUTH_URL: "http://localhost:3294/authorization", MP_API_URL: "http://localhost:3294", NEXT_PUBLIC_SITE_URL: "http://localhost:3212" }, reuseExistingServer: false, timeout: 60_000 }],
});
