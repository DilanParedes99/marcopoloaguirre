import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { cargar, contraste } from "./ayudas.ts";

const WCAG_22_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const resumen = (v: { id: string; nodes: { target: unknown }[] }[]) =>
  v.map((x) => `${x.id}: ${x.nodes.map((n) => JSON.stringify(n.target)).join(", ")}`);

for (const ancho of [390, 1440]) {
  test(`WCAG 2.2 AA sin violaciones a ${ancho} px`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 900 });
    await cargar(page);
    const r = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
    expect(resumen(r.violations)).toEqual([]);
  });
}

test("WCAG 2.2 AA en la página 404", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/no-existe/");
  const r = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
  expect(resumen(r.violations)).toEqual([]);
});

test("WCAG 2.2 AA con el visor abierto", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await cargar(page);
  await page.locator("#galeria button.cursor-zoom-in").first().click();
  await page.waitForTimeout(400);
  const r = await new AxeBuilder({ page }).include(".visor:popover-open").withTags(WCAG_22_AA).analyze();
  expect(resumen(r.violations)).toEqual([]);
});

test("un solo h1 y encabezados en orden", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);
  const niveles = await page.locator("h1, h2, h3").evaluateAll((hs) =>
    hs.filter((h) => !h.closest(".visor")).map((h) => Number(h.tagName[1])),
  );
  for (let i = 1; i < niveles.length; i++) expect(niveles[i]! - niveles[i - 1]!).toBeLessThanOrEqual(1);
});

/** Enfoca con teclado (para que aplique :focus-visible) y mide el anillo contra el fondo de su superficie. */
async function anillo(page: Page, selector: string) {
  await page.keyboard.press("Tab");
  const el = page.locator(selector).first();
  await el.focus();
  return el.evaluate((e) => {
    const s = getComputedStyle(e);
    let sup: Element | null = e;
    while (sup && getComputedStyle(sup).backgroundColor.match(/rgba\(0, 0, 0, 0\)|transparent/)) sup = sup.parentElement;
    return {
      visible: e.matches(":focus-visible"),
      estilo: s.outlineStyle,
      grosor: parseFloat(s.outlineWidth),
      color: s.outlineColor,
      fondo: sup ? getComputedStyle(sup).backgroundColor : "rgb(255, 255, 255)",
    };
  });
}

for (const [superficie, selector] of [
  ["blanco (menú)", 'nav a[href="#biografia"]'],
  ["guinda (fuente de una acción)", "#acciones a[rel~=noopener]"],
  ["guinda (foto de la galería)", "#galeria button.cursor-zoom-in"],
  ["blanco (redes)", "#redes a"],
] as const) {
  test(`foco visible sobre ${superficie}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const a = await anillo(page, selector);
    expect(a.visible).toBe(true);
    expect(a.estilo).toBe("solid");
    expect(a.grosor).toBeGreaterThanOrEqual(3);
    expect(contraste(a.color, a.fondo), `${a.color} sobre ${a.fondo}`).toBeGreaterThanOrEqual(3);
  });
}

test("foco visible sobre azul (visor)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await cargar(page);
  await page.locator("#galeria button.cursor-zoom-in").first().focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(350);
  const a = await page.evaluate(() => {
    const e = document.activeElement as HTMLElement;
    const s = getComputedStyle(e);
    return { texto: e.textContent?.trim(), visible: e.matches(":focus-visible"), grosor: parseFloat(s.outlineWidth), color: s.outlineColor, fondo: getComputedStyle(e.closest(".visor")!).backgroundColor };
  });
  expect(a.texto).toContain("Cerrar");
  expect(a.visible).toBe(true);
  expect(a.grosor).toBeGreaterThanOrEqual(3);
  expect(contraste(a.color, a.fondo)).toBeGreaterThanOrEqual(3);
});
