import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * Carrusel automático de la galería (public/carrusel.js). El reloj de Playwright
 * adelanta los 5 s del intervalo sin esperarlos.
 */

const posicion = (page: Page) => page.locator("[data-carrusel]").evaluate((u) => Math.round(u.scrollLeft));
/** Texto visible del botón de pausa (el CSS muestra una de las dos etiquetas). */
const etiqueta = (page: Page) => page.locator("[data-carrusel-pausa] [data-carrusel-texto]:visible").textContent();

async function irAGaleria(page: Page) {
  await page.clock.install();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.locator("#galeria").scrollIntoViewIfNeeded();
  // Aleja el ratón de la galería: estar «encima» la pausa.
  await page.mouse.move(5, 5);
  await page.clock.runFor(500);
}

/** Adelanta un intervalo y deja terminar el desplazamiento suave. */
async function unIntervalo(page: Page) {
  await page.clock.runFor(5100);
  await expect.poll(() => posicion(page)).toBeGreaterThanOrEqual(0);
}

test("avanza solo cada 5 s y muestra los controles", async ({ page }) => {
  await irAGaleria(page);
  await expect(page.locator("[data-carrusel-controles]")).toBeVisible();
  expect(await posicion(page)).toBe(0);
  await unIntervalo(page);
  await expect.poll(() => posicion(page)).toBeGreaterThan(100);
});

test("Pausar detiene el avance y Reproducir lo reanuda", async ({ page }) => {
  await irAGaleria(page);
  await page.getByRole("button", { name: "Pausar carrusel" }).click();
  await page.mouse.move(5, 5);
  expect(await etiqueta(page)).toBe("Reproducir");
  await page.clock.runFor(11000);
  expect(await posicion(page)).toBe(0);
  await page.getByRole("button", { name: "Reproducir carrusel" }).click();
  await page.mouse.move(5, 5);
  await page.locator("#galeria button").first().blur();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await unIntervalo(page);
  await expect.poll(() => posicion(page)).toBeGreaterThan(100);
});

test("se detiene con el ratón encima", async ({ page }) => {
  await irAGaleria(page);
  await page.locator("[data-carrusel] li").first().hover();
  await page.clock.runFor(11000);
  expect(await posicion(page)).toBe(0);
});

test("Siguiente y Anterior mueven una foto", async ({ page }) => {
  await irAGaleria(page);
  await page.getByRole("button", { name: "Foto siguiente" }).click();
  await expect.poll(() => posicion(page)).toBeGreaterThan(100);
  await page.getByRole("button", { name: "Foto anterior" }).click();
  await expect.poll(() => posicion(page)).toBe(0);
});

test("con «reducir movimiento» empieza en pausa", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.clock.install();
  await page.goto("/");
  await page.locator("#galeria").scrollIntoViewIfNeeded();
  await page.mouse.move(5, 5);
  expect(await etiqueta(page)).toBe("Reproducir");
  await page.clock.runFor(11000);
  expect(await posicion(page)).toBe(0);
  await ctx.close();
});

test("sin errores de hidratación de React, con y sin «reducir movimiento»", async ({ browser }) => {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    const ctx = await browser.newContext({ reducedMotion });
    const page = await ctx.newPage();
    const errores: string[] = [];
    page.on("pageerror", (e) => errores.push(e.message));
    page.on("console", (m) => m.type() === "error" && errores.push(m.text()));
    await page.goto("/");
    await expect(page.locator("[data-carrusel-controles]")).toBeVisible();
    expect(errores, reducedMotion).toEqual([]);
    await ctx.close();
  }
});

test("sin JavaScript no aparecen controles que no harían nada", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.locator("[data-carrusel-controles]")).toBeHidden();
  await expect(page.locator("[data-carrusel] li").first()).toBeVisible();
  await ctx.close();
});

test("el carrusel con controles cumple WCAG 2.2 AA", async ({ page }) => {
  await irAGaleria(page);
  const r = await new AxeBuilder({ page })
    .include("#galeria")
    .exclude(".visor")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
});
