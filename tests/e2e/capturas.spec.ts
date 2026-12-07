import { test } from "@playwright/test";
import { cargar } from "./ayudas.ts";

/*
 * Capturas de entrega (390, 768 y 1440 px) en docs/capturas/. Solo corre con
 * CAPTURAS=1 (npm run capturas), sobre la vista previa del contenido real.
 */
test.skip(!process.env.CAPTURAS, "solo con npm run capturas");

for (const ancho of [390, 768, 1440]) {
  test(`captura a ${ancho} px`, async ({ browser }) => {
    // bypassCSP solo aquí: permite inyectar el estilo que fija las animaciones.
    const ctx = await browser.newContext({ viewport: { width: ancho, height: 900 }, deviceScaleFactor: 2, bypassCSP: true });
    const page = await ctx.newPage();
    await cargar(page);
    // La aparición está ligada al scroll; una captura de página completa no hace
    // scroll, así que se muestra todo en su estado final.
    await page.addStyleTag({ content: ".revelar, .entrada, .entrada-foto img { animation: none !important; }" });
    // La tira de la galería se desplazó al cargar sus fotos: se muestra desde el inicio.
    await page.evaluate(() => document.querySelectorAll("ul").forEach((u) => (u.scrollLeft = 0)));
    await page.screenshot({ path: `docs/capturas/${ancho}.jpg`, fullPage: true, type: "jpeg", quality: 80 });
    await ctx.close();
  });
}
