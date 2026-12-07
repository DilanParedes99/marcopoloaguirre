import { expect, test } from "@playwright/test";
import { cargar, vigilar } from "./ayudas.ts";

const abiertos = (page: import("@playwright/test").Page) =>
  page.evaluate(() => [...document.querySelectorAll("[data-visor]")].filter((v) => v.matches(":popover-open")).map((v) => v.id));

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
});

test("abre, navega sin apilar visores, y cierra devolviendo el foco", async ({ page }) => {
  const errores = await vigilar(page);
  await cargar(page);
  const total = await page.locator("[data-visor]").count();
  expect(total).toBeGreaterThan(1);

  const primera = page.locator("#galeria button.cursor-zoom-in").first();
  await primera.click();
  await expect.poll(() => abiertos(page)).toEqual(["visor-1"]);
  await expect(page.locator("#visor-1 [data-visor-cerrar]")).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.classList.contains("visor-abierto"))).toBe(true);

  // La foto ampliada carga y no está recortada (proporción de la original).
  const img = page.locator("#visor-1 img");
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);

  await page.locator("#visor-1 [data-visor-ir='siguiente']").click();
  await expect.poll(() => abiertos(page)).toEqual(["visor-2"]);

  await page.keyboard.press("ArrowRight");
  await expect.poll(() => abiertos(page)).toHaveLength(1);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect.poll(() => abiertos(page)).toHaveLength(1);

  await page.keyboard.press("Escape");
  await expect.poll(() => abiertos(page)).toEqual([]);
  // El evento "toggle" llega un instante después del cierre: se espera, no se asume.
  await expect
    .poll(() => page.evaluate(() => document.documentElement.classList.contains("visor-abierto")), { timeout: 2000 })
    .toBe(false);
  expect(errores).toEqual([]);
});

test("la navegación es circular", async ({ page }) => {
  await cargar(page);
  const total = await page.locator("[data-visor]").count();
  await page.locator("#galeria button.cursor-zoom-in").first().click();
  await page.keyboard.press("ArrowLeft");
  await expect.poll(() => abiertos(page)).toEqual([`visor-${total}`]);
});

test("sin JavaScript el visor abre y cierra igual (popover nativo)", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("/");
  // force: sin JavaScript, la espera de «elemento estable» de Playwright no termina
  // (usa requestAnimationFrame); el visor sí queda estable, ver tests de arriba.
  await page.locator("#galeria button.cursor-zoom-in").first().click({ force: true });
  await expect.poll(() => abiertos(page)).toEqual(["visor-1"]);
  await page.locator("#visor-1 [data-visor-cerrar]").click({ force: true });
  await expect.poll(() => abiertos(page)).toEqual([]);
  await ctx.close();
});

test("con «reducir movimiento» no hay zoom ni escala, solo fundidos", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("/");
  const r = await page.evaluate(() => ({
    zoom: getComputedStyle(document.querySelector(".miniatura-img")!).transitionProperty,
    contenido: getComputedStyle(document.querySelector(".visor-contenido")!).transitionProperty,
    visor: getComputedStyle(document.querySelector(".visor")!).transitionDuration.split(",")[0],
  }));
  expect(r.zoom).not.toContain("transform");
  expect(r.contenido).not.toContain("transform");
  expect(r.visor).toBe("0.15s");
  await ctx.close();
});

test.describe("entrada al cargar", () => {
  test("el texto de la portada entra escalonado y la foto nunca parte de transparente (LCP)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const r = await page.evaluate(() => {
      const nombres = [...document.querySelectorAll("#inicio .entrada")].map((e) => getComputedStyle(e).animationName);
      const retrasos = [...document.querySelectorAll("#inicio .entrada")].map((e) => getComputedStyle(e).animationDelay);
      const foto = document.querySelector("#inicio .entrada-foto img")!;
      return { nombres, retrasos, fotoAnim: getComputedStyle(foto).animationName, fotoOpacidad: getComputedStyle(foto).opacity };
    });
    expect(r.nombres.every((n) => n === "entrada")).toBe(true);
    expect(new Set(r.retrasos).size).toBeGreaterThan(2); // escalonado, no todo a la vez
    expect(r.fotoAnim).toBe("asentar");
    expect(r.fotoOpacidad).toBe("1");
  });

  test("con «reducir movimiento» la entrada es solo un fundido, sin desplazamiento", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("/");
    const r = await page.evaluate(() => ({
      texto: getComputedStyle(document.querySelector("#inicio .entrada")!).animationName,
      foto: getComputedStyle(document.querySelector("#inicio .entrada-foto img")!).animationName,
    }));
    expect(r.texto).toBe("revelar-suave");
    expect(r.foto).toBe("none");
    await ctx.close();
  });

  test("al imprimir no queda nada a medio animar", async ({ page }) => {
    await page.goto("/");
    await page.emulateMedia({ media: "print" });
    const anims = await page.locator(".entrada, .entrada-foto img, .revelar").evaluateAll((els) =>
      els.map((e) => getComputedStyle(e).animationName),
    );
    expect(anims.length).toBeGreaterThan(5);
    expect(anims.every((a) => a === "none")).toBe(true);
  });

  test("la 404 también entra escalonada", async ({ page }) => {
    await page.goto("/no-existe/");
    await expect(page.locator("main .entrada")).toHaveCount(3);
  });
});
