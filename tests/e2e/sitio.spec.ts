import { expect, test } from "@playwright/test";
import { ANCHOS, cargar, vigilar } from "./ayudas.ts";

for (const ancho of ANCHOS) {
  test(`sin desborde horizontal a ${ancho} px`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 900 });
    await cargar(page);
    const r = await page.evaluate(() => {
      const doc = document.documentElement;
      // Lo que está dentro de un contenedor que recorta (p. ej. la tira de la galería,
      // con scroll horizontal) puede quedar fuera de la pantalla a propósito.
      const recortado = (e: Element) => {
        for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
          if (getComputedStyle(p).overflowX !== "visible") return true;
        }
        return false;
      };
      const fuera = [...document.querySelectorAll("body *:not(.visor *)")]
        .filter((e) => {
          const b = e.getBoundingClientRect();
          return b.width > 0 && b.right > doc.clientWidth + 0.5 && !recortado(e);
        })
        .map((e) => e.tagName.toLowerCase());
      return { scroll: doc.scrollWidth, cliente: doc.clientWidth, fuera };
    });
    expect(r.fuera).toEqual([]);
    expect(r.scroll).toBeLessThanOrEqual(r.cliente);
  });
}

for (const ancho of [390, 1440]) {
  test(`sin errores de consola ni violaciones de CSP a ${ancho} px`, async ({ page }) => {
    const errores = await vigilar(page);
    await page.setViewportSize({ width: ancho, height: 900 });
    await cargar(page);
    expect(errores).toEqual([]);
  });
}

test("el nombre escala sin salirse de su columna", async ({ page }) => {
  for (const [ancho, minimo, maximo] of [[320, 50, 60], [390, 64, 72], [1440, 120, 128]] as const) {
    await page.setViewportSize({ width: ancho, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const px = await page.locator("h1 > span > span").first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    expect(px, `a ${ancho} px`).toBeGreaterThanOrEqual(minimo);
    expect(px, `a ${ancho} px`).toBeLessThanOrEqual(maximo);
  }
});

test("áreas táctiles de 44 px o más en móvil", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await cargar(page);
  const pequenas = await page.evaluate(() =>
    [...document.querySelectorAll("a, button")]
      .filter((e) => !e.closest(".visor") && !e.classList.contains("sr-only"))
      .map((e) => ({ texto: e.textContent?.trim().slice(0, 30), caja: e.getBoundingClientRect() }))
      .filter(({ caja }) => caja.width > 0 && (caja.height < 44 || caja.width < 44))
      .map(({ texto, caja }) => `${texto} (${Math.round(caja.width)}×${Math.round(caja.height)})`),
  );
  expect(pequenas).toEqual([]);
});

test("cabeceras de seguridad (las mismas de vercel.json)", async ({ request }) => {
  const r = await request.get("/");
  const h = r.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["strict-transport-security"]).toContain("max-age=");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(h["permissions-policy"]).toContain("camera=()");
});

test("CSP por página sin 'unsafe-inline' en scripts", async ({ page }) => {
  await page.goto("/");
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content");
  expect(csp).toMatch(/script-src 'self'( 'sha256-[^']+')+/);
  expect(csp).not.toContain("unsafe-inline");
});

test("la vista previa no se indexa", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test("metadatos para compartir con imagen válida", async ({ page, request }) => {
  await page.goto("/");
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(og).toMatch(/^https?:\/\//);
  const r = await request.get(new URL(og!).pathname);
  expect(r.status()).toBe(200);
  expect(r.headers()["content-type"]).toBe("image/png");
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
});

test("las fotos cargan en AVIF y con caché permanente", async ({ page, request }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await cargar(page);
  const fotos = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLImageElement>("img:not(.visor img)")].map((i) => ({ src: i.currentSrc, ok: i.complete && i.naturalWidth > 0 })),
  );
  expect(fotos.length).toBeGreaterThan(0);
  for (const f of fotos) {
    expect(f.ok, f.src).toBe(true);
    expect(f.src).toMatch(/\.avif$/);
  }
  const r = await request.get(new URL(fotos[0]!.src).pathname);
  expect(r.headers()["cache-control"]).toContain("immutable");
});

test("al imprimir, la galería se ve completa (sin animación de aparición)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.emulateMedia({ media: "print" });
  const opacidades = await page.locator(".revelar").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
  expect(opacidades.length).toBeGreaterThan(0);
  for (const o of opacidades) expect(o).toBe("1");
});

test("una ruta inexistente responde 404 en español y lleva a la página principal", async ({ page }) => {
  const errores = await vigilar(page);
  const r = await page.goto("/quiniela/resultados/");
  expect(r?.status()).toBe(404);
  await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  await expect(page.locator("h1")).toHaveText(/esta página no existe/i);
  for (const robots of await page.locator('meta[name="robots"]').all()) {
    await expect(robots).toHaveAttribute("content", /noindex/);
  }
  await expect(page.locator("head title")).toHaveCount(1);
  await expect(page).toHaveTitle(/^Página no encontrada/);
  await expect(page.locator('nav a[href="/#biografia"]')).toHaveCount(1);
  await page.getByRole("link", { name: "Ir a la página principal" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("#biografia")).toBeVisible();
  // El navegador registra el 404 del propio documento: es el comportamiento esperado.
  expect(errores.filter((e) => !e.includes("status of 404"))).toEqual([]);
});
