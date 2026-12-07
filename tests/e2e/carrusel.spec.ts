import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * Galería en flujo continuo (public/carrusel.js): sin botones; se mueve sola, se
 * frena con el ratón encima o con foco, y respeta «reducir movimiento».
 */

const posicion = (page: Page) => page.locator("[data-carrusel]").evaluate((u) => u.scrollLeft);

async function irAGaleria(page: Page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  // Aleja el ratón de la galería: estar «encima» la frena.
  await page.mouse.move(5, 5);
  await page.locator("#galeria h2").scrollIntoViewIfNeeded();
}

test("fluye sola, sin botones, y se frena con el ratón encima", async ({ page }) => {
  await irAGaleria(page);
  await expect(page.locator("#galeria [data-carrusel-pausa], #galeria [data-carrusel-ir]")).toHaveCount(0);
  const a = await posicion(page);
  await page.waitForTimeout(1500);
  const b = await posicion(page);
  expect(b - a).toBeGreaterThan(15); // ~32 px/s en escritorio

  await page.locator("[data-carrusel] li").first().hover();
  await page.waitForTimeout(800); // deja terminar el frenado suave
  const c = await posicion(page);
  await page.waitForTimeout(1000);
  expect(Math.abs((await posicion(page)) - c)).toBeLessThan(2);
});

test("se frena con foco de teclado dentro de la galería", async ({ page }) => {
  await irAGaleria(page);
  await page.locator("[data-carrusel] li:not([data-carrusel-copia]) button").first().focus();
  await page.waitForTimeout(800);
  const c = await posicion(page);
  await page.waitForTimeout(1000);
  expect(Math.abs((await posicion(page)) - c)).toBeLessThan(2);
});

test("las copias del bucle se ven pero no se anuncian ni reciben foco", async ({ page }) => {
  await irAGaleria(page);
  const copias = page.locator("[data-carrusel-copia]");
  const originales = page.locator("[data-carrusel] li:not([data-carrusel-copia])");
  await expect(copias).toHaveCount(await originales.count());
  await expect(copias.first()).toBeVisible();
  await expect(copias.first()).toHaveAttribute("aria-hidden", "true");
  for (const boton of await copias.locator("button").all()) await expect(boton).toHaveAttribute("tabindex", "-1");
});

test("una copia abre el visor de su foto original", async ({ page }) => {
  await irAGaleria(page);
  await page.locator("[data-carrusel-copia] button").first().click({ force: true });
  await expect(page.locator("#visor-1")).toBeVisible();
});

test("con «reducir movimiento» no se mueve sola y no hay copias", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("/");
  await page.mouse.move(5, 5);
  await page.locator("#galeria h2").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  expect(await posicion(page)).toBe(0);
  await expect(page.locator("[data-carrusel-copia]").first()).toBeHidden();
  await ctx.close();
});

test("sin JavaScript no se repiten fotos y la tira se desliza a mano", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.locator("[data-carrusel-copia]").first()).toBeHidden();
  await expect(page.locator("[data-carrusel] li").first()).toBeVisible();
  await ctx.close();
});

test("sin errores de hidratación de React, con y sin «reducir movimiento»", async ({ browser }) => {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    const ctx = await browser.newContext({ reducedMotion });
    const page = await ctx.newPage();
    const errores: string[] = [];
    page.on("pageerror", (e) => errores.push(e.message));
    page.on("console", (m) => m.type() === "error" && errores.push(m.text()));
    await page.goto("/", { waitUntil: "networkidle" });
    expect(errores, reducedMotion).toEqual([]);
    await ctx.close();
  }
});

test("la tira a todo el ancho no desborda la página", async ({ page }) => {
  for (const ancho of [390, 1440]) {
    await page.setViewportSize({ width: ancho, height: 900 });
    await page.goto("/");
    const r = await page.evaluate(() => ({
      pagina: document.documentElement.scrollWidth,
      cliente: document.documentElement.clientWidth,
      tira: Math.round(document.querySelector("[data-carrusel]")!.getBoundingClientRect().width),
    }));
    expect(r.pagina, `a ${ancho}`).toBeLessThanOrEqual(r.cliente);
    expect(r.tira, `a ${ancho}`).toBe(r.cliente);
  }
});

test("la galería cumple WCAG 2.2 AA", async ({ page }) => {
  await irAGaleria(page);
  const r = await new AxeBuilder({ page })
    .include("#galeria")
    .exclude(".visor")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
});
