// Genera las variantes de cada foto de la fuente activa (content/ o
// content-demo/) en public/fotos/ y un manifiesto en generated/imagenes.json.
//
// - Recorta al centro con la proporción de su caja: 4:5 la portada, 1:1 la
//   galería (lo mismo que hacía object-cover, pero sin enviar píxeles de más).
// - AVIF y WebP en tres anchos; nunca agranda la foto original.
// - sharp descarta los metadatos (EXIF, GPS, modelo de cámara) por defecto.
// - El nombre de salida lleva un hash del original: si la foto cambia, cambia
//   la URL, así que se puede cachear para siempre.
//
// JavaScript plano a propósito: corre con Node 20+ y en Windows.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const RECETA = "v1"; // cambiarla obliga a regenerar todo
/** proporcion null = sin recorte (respeta la foto original). */
export const PERFILES = {
  portada: { proporcion: [4, 5], anchos: [400, 800, 1200] },
  destacada: { proporcion: [3, 2], anchos: [640, 1024, 1600] },
  galeria: { proporcion: [1, 1], anchos: [320, 640, 960] },
  detalle: { proporcion: null, anchos: [960, 1600, 2400] },
};
const CALIDAD = { avif: { quality: 50, effort: 4 }, webp: { quality: 76 } };
const PENDIENTE = "PENDIENTE";

/** Qué fotos usa el contenido y con qué perfil. */
export function fotosDelContenido(dirContenido) {
  const leer = (n) => JSON.parse(readFileSync(path.join(dirContenido, n), "utf8"));
  const lista = [{ archivo: leer("perfil.json").foto.archivo, perfil: "portada" }];
  // La primera foto de la galería va destacada (3:2); el resto, en cuadrícula (1:1).
  // Todas se pueden ampliar en el visor, sin recorte ("detalle").
  // Todas tienen además el recorte cuadrado, para composiciones que las muestran iguales.
  leer("galeria.json").fotos.forEach((f, i) => {
    if (i === 0) lista.push({ archivo: f.archivo, perfil: "destacada" });
    lista.push({ archivo: f.archivo, perfil: "galeria" });
    lista.push({ archivo: f.archivo, perfil: "detalle" });
  });
  return lista.filter((f) => f.archivo !== PENDIENTE);
}

/** Anchos a generar: los del perfil que no superan el ancho disponible tras el recorte. */
export function anchosPara(perfil, anchoOriginal, altoOriginal) {
  const proporcion = PERFILES[perfil].proporcion;
  const anchoRecorte = proporcion
    ? Math.min(anchoOriginal, Math.floor((altoOriginal * proporcion[0]) / proporcion[1]))
    : anchoOriginal;
  const anchos = PERFILES[perfil].anchos.filter((w) => w <= anchoRecorte);
  return anchos.length > 0 ? anchos : [anchoRecorte];
}

export async function optimizar({ dirContenido, dirSalida, rutaManifiesto, log = console.log }) {
  mkdirSync(dirSalida, { recursive: true });
  const manifiesto = {};
  const vigentes = new Set();
  const avisos = [];

  const vistos = new Set();
  for (const { archivo, perfil } of fotosDelContenido(dirContenido)) {
    if (vistos.has(`${perfil}:${archivo}`)) continue; // la misma foto repetida en la galería
    vistos.add(`${perfil}:${archivo}`);
    const origen = path.join(dirContenido, "fotos", archivo);
    if (!existsSync(origen)) {
      avisos.push(`No existe ${path.relative(process.cwd(), origen)}`);
      continue;
    }
    const bytes = readFileSync(origen);
    const meta = await sharp(bytes).rotate().metadata();
    // rotate() aplica la orientación EXIF; autoOrient corrige ancho/alto.
    const ancho = meta.autoOrient?.width ?? meta.width;
    const alto = meta.autoOrient?.height ?? meta.height;
    // Sin recorte, la proporción es la de la foto original.
    const [pw, ph] = PERFILES[perfil].proporcion ?? [ancho, alto];
    const hash = createHash("sha256").update(bytes).update(`${RECETA}:${perfil}`).digest("hex").slice(0, 10);
    const base = path.parse(archivo).name;
    const anchos = anchosPara(perfil, ancho, alto);
    if (anchos[anchos.length - 1] < PERFILES[perfil].anchos[1]) {
      avisos.push(`${archivo} (${perfil}): baja resolución (${ancho}×${alto}); se verá borrosa en pantallas de alta densidad`);
    }

    const variantes = { avif: [], webp: [] };
    for (const w of anchos) {
      const h = Math.round((w * ph) / pw);
      for (const formato of /** @type {const} */ (["avif", "webp"])) {
        const nombre = `${base}-${w}-${hash}.${formato}`;
        const destino = path.join(dirSalida, nombre);
        vigentes.add(nombre);
        if (!existsSync(destino)) {
          await sharp(bytes)
            .rotate()
            .resize({ width: w, height: h, fit: "cover", position: "centre" })
            [formato](CALIDAD[formato])
            .toFile(destino);
        }
        variantes[formato].push({ ancho: w, alto: h, src: `/fotos/${nombre}` });
      }
    }
    // Una misma foto puede usarse en la portada y en la galería: cada uso tiene
    // su propio recorte, así que el manifiesto se indexa por foto y por perfil.
    manifiesto[archivo] ??= {};
    manifiesto[archivo][perfil] = {
      proporcion: PERFILES[perfil].proporcion ? `${pw} / ${ph}` : "original",
      variantes,
    };
  }

  // Borra variantes de fotos que ya no se usan.
  for (const f of readdirSync(dirSalida)) {
    if (!vigentes.has(f)) rmSync(path.join(dirSalida, f), { force: true });
  }

  mkdirSync(path.dirname(rutaManifiesto), { recursive: true });
  writeFileSync(rutaManifiesto, `${JSON.stringify(manifiesto, null, 2)}\n`);
  for (const a of avisos) log(`Aviso: ${a}`);
  const usos = Object.values(manifiesto).reduce((n, m) => n + Object.keys(m).length, 0);
  log(`Fotos optimizadas: ${Object.keys(manifiesto).length} foto(s), ${usos} recorte(s), ${vigentes.size} archivos`);
  return { manifiesto, avisos };
}

// CLI
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const fuente = process.env.CONTENT_SOURCE === "demo" ? "content-demo" : "content";
  await optimizar({
    dirContenido: path.join(process.cwd(), fuente),
    dirSalida: path.join(process.cwd(), "public", "fotos"),
    rutaManifiesto: path.join(process.cwd(), "generated", "imagenes.json"),
  });
}
