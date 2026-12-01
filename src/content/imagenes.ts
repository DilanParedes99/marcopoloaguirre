import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export type Variante = { ancho: number; alto: number; src: string };
export type Perfil = "portada" | "destacada" | "galeria" | "detalle";
export type Imagen = {
  proporcion: string;
  variantes: { avif: Variante[]; webp: Variante[] };
};

let cache: Record<string, Partial<Record<Perfil, Imagen>>> | undefined;

const enDesarrollo = () => process.env.NODE_ENV === "development";
const COMO_ARREGLAR = "Detén npm run dev (Ctrl+C) y vuelve a ejecutarlo; en el build, npm run build lo genera.";

/**
 * Manifiesto que escribe scripts/optimize-images.mjs antes de next build / next dev.
 * En el build, una foto sin procesar es un error (no se publica una página rota).
 * En desarrollo devuelve null y la página muestra un aviso en lugar de caerse.
 */
export function imagen(archivo: string, perfil: Perfil): Imagen | null {
  // En `next dev` se relee siempre: scripts/dev.mjs lo regenera al cambiar content/.
  if (cache === undefined || enDesarrollo()) {
    const ruta = path.join(process.cwd(), "generated", "imagenes.json");
    if (!existsSync(ruta)) {
      if (enDesarrollo()) return null;
      throw new Error(`Falta generated/imagenes.json. ${COMO_ARREGLAR}`);
    }
    cache = JSON.parse(readFileSync(ruta, "utf8")) as Record<string, Partial<Record<Perfil, Imagen>>>;
  }
  const img = cache[archivo]?.[perfil];
  if (img) return img;
  if (enDesarrollo()) {
    console.warn(`[fotos] ${archivo} (${perfil}) aún no está procesada. ${COMO_ARREGLAR}`);
    return null;
  }
  throw new Error(`La foto ${archivo} (${perfil}) no está en generated/imagenes.json. ${COMO_ARREGLAR}`);
}

export const srcset = (vs: Variante[]) => vs.map((v) => `${v.src} ${v.ancho}w`).join(", ");
