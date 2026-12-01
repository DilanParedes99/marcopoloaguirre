import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
// @ts-expect-error: módulo JS sin tipos
import { anchosPara, optimizar } from "../../scripts/optimize-images.mjs";

async function escenario(ancho: number, alto: number) {
  const dir = mkdtempSync(path.join(tmpdir(), "img-"));
  const contenido = path.join(dir, "content");
  mkdirSync(path.join(contenido, "fotos"), { recursive: true });
  const foto = (archivo: string) => ({ archivo });
  writeFileSync(path.join(contenido, "perfil.json"), JSON.stringify({ foto: foto("retrato.jpg") }));
  writeFileSync(path.join(contenido, "galeria.json"), JSON.stringify({ fotos: [foto("g.jpg"), foto("PENDIENTE")] }));
  const conExif = (w: number, h: number) =>
    sharp({ create: { width: w, height: h, channels: 3, background: "#888" } })
      .withMetadata({ exif: { IFD0: { Copyright: "dato privado", Artist: "camara" } } })
      .jpeg()
      .toBuffer();
  writeFileSync(path.join(contenido, "fotos", "retrato.jpg"), await conExif(ancho, alto));
  writeFileSync(path.join(contenido, "fotos", "g.jpg"), await conExif(ancho, alto));
  const salida = path.join(dir, "public", "fotos");
  const r = await optimizar({ dirContenido: contenido, dirSalida: salida, rutaManifiesto: path.join(dir, "m.json"), log: () => {} });
  return { ...r, salida };
}

describe("optimizador de imágenes", () => {
  it("nunca agranda: limita los anchos a lo que da el recorte", () => {
    expect(anchosPara("portada", 3000, 4000)).toEqual([400, 800, 1200]);
    expect(anchosPara("portada", 900, 2000)).toEqual([400, 800]);
    expect(anchosPara("galeria", 300, 300)).toEqual([300]);
    expect(anchosPara("detalle", 1800, 1200)).toEqual([960, 1600]);
  });

  it("recorta a la proporción de su caja y genera AVIF y WebP", async () => {
    const { manifiesto, salida } = await escenario(2000, 1500);
    const retrato = manifiesto["retrato.jpg"].portada;
    expect(retrato.proporcion).toBe("4 / 5");
    const webp = path.join(salida, path.basename(retrato.variantes.webp[0].src));
    const m = await sharp(webp).metadata();
    expect(m.width! / m.height!).toBeCloseTo(4 / 5, 2);
    // g.jpg es la primera de la galería: va destacada (3:2) y además sin recorte.
    expect(manifiesto["g.jpg"].destacada.proporcion).toBe("3 / 2");
    expect(manifiesto["g.jpg"].detalle.proporcion).toBe("original");
    expect(manifiesto).not.toHaveProperty("PENDIENTE");
    expect(readdirSync(salida).some((f) => f.endsWith(".avif"))).toBe(true);
  });

  it("la misma foto en portada y galería genera los dos recortes", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "img-"));
    const contenido = path.join(dir, "content");
    mkdirSync(path.join(contenido, "fotos"), { recursive: true });
    writeFileSync(path.join(contenido, "perfil.json"), JSON.stringify({ foto: { archivo: "una.png" } }));
    writeFileSync(path.join(contenido, "galeria.json"), JSON.stringify({ fotos: [{ archivo: "otra.png" }, { archivo: "una.png" }] }));
    const png = await sharp({ create: { width: 1600, height: 1200, channels: 3, background: "#777" } }).png().toBuffer();
    writeFileSync(path.join(contenido, "fotos", "una.png"), png);
    writeFileSync(path.join(contenido, "fotos", "otra.png"), png);
    const salida = path.join(dir, "out");
    const { manifiesto } = await optimizar({ dirContenido: contenido, dirSalida: salida, rutaManifiesto: path.join(dir, "m.json"), log: () => {} });
    expect(manifiesto["una.png"].portada.proporcion).toBe("4 / 5");
    expect(manifiesto["una.png"].galeria.proporcion).toBe("1 / 1");
    for (const [perfil, ratio] of [["portada", 4 / 5], ["galeria", 1]] as const) {
      const f = path.join(salida, path.basename(manifiesto["una.png"][perfil].variantes.webp[0].src));
      const m = await sharp(f).metadata();
      expect(m.width! / m.height!).toBeCloseTo(ratio, 2);
    }
  });

  it("la vista de detalle conserva la proporción original", async () => {
    const { manifiesto, salida } = await escenario(1800, 1200);
    const det = manifiesto["g.jpg"].detalle.variantes.webp;
    expect(det.map((v: { ancho: number }) => v.ancho)).toEqual([960, 1600]);
    const m = await sharp(path.join(salida, path.basename(det[0].src))).metadata();
    expect(m.width! / m.height!).toBeCloseTo(1800 / 1200, 2);
    expect(det[0].alto).toBe(640);
  });

  it("elimina los metadatos EXIF (pueden incluir ubicación GPS)", async () => {
    const { salida } = await escenario(1200, 1500);
    for (const f of readdirSync(salida)) {
      const m = await sharp(path.join(salida, f)).metadata();
      expect(m.exif, f).toBeUndefined();
    }
  });

  it("avisa cuando la foto es de baja resolución", async () => {
    const { avisos } = await escenario(300, 375);
    expect(avisos.join("\n")).toMatch(/baja resolución/);
  });
});
