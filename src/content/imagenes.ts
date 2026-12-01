import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export type Variante = { ancho: number; alto: number; src: string };
export type Perfil = "portada" | "destacada" | "galeria" | "detalle";
export type Imagen = {
  proporcion: string;
  variantes: { avif: Variante[]; webp: Variante[] };
};

let cache: Record<string, Partial<Record<Perfil, Imagen>>> | undefined;

/** Manifiesto que escribe scripts/optimize-images.mjs antes de next build / next dev. */
export function imagen(archivo: string, perfil: Perfil): Imagen {
  // En `next dev` se relee siempre: scripts/dev.mjs lo regenera al cambiar content/.
  if (cache === undefined || process.env.NODE_ENV === "development") {
    const ruta = path.join(process.cwd(), "generated", "imagenes.json");
    if (!existsSync(ruta)) {
      throw new Error("Falta generated/imagenes.json. Ejecuta `node scripts/optimize-images.mjs` (lo hacen npm run dev y npm run build).");
    }
    cache = JSON.parse(readFileSync(ruta, "utf8")) as Record<string, Partial<Record<Perfil, Imagen>>>;
  }
  const img = cache[archivo]?.[perfil];
  if (!img) throw new Error(`La foto ${archivo} (${perfil}) no está en generated/imagenes.json; vuelve a ejecutar el optimizador.`);
  return img;
}

export const srcset = (vs: Variante[]) => vs.map((v) => `${v.src} ${v.ancho}w`).join(", ");
