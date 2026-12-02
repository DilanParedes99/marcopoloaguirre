import { defineConfig } from "@playwright/test";

/*
 * Pruebas de navegador contra el build estático (out/), servido con las mismas
 * cabeceras que vercel.json (scripts/servir.mjs). Corre primero un build:
 * `npm run test:e2e` usa los datos de prueba (completos y estables).
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://localhost:4173", trace: "off", browserName: "chromium" },
  webServer: {
    command: "node scripts/servir.mjs 4173",
    url: "http://localhost:4173/",
    reuseExistingServer: !process.env.CI,
  },
});
