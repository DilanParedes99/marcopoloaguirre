import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Contenido, Foto } from "./schema.ts";
import { PENDIENTE } from "./schema.ts";

/** JSON con claves ordenadas, para que el hash no dependa del formato. */
function canonico(valor: unknown): string {
  if (Array.isArray(valor)) return `[${valor.map(canonico).join(",")}]`;
  if (valor !== null && typeof valor === "object") {
    const claves = Object.keys(valor).sort();
    const obj = valor as Record<string, unknown>;
    return `{${claves.map((k) => `${JSON.stringify(k)}:${canonico(obj[k])}`).join(",")}}`;
  }
  return JSON.stringify(valor);
}

export function fotosDe(c: Contenido): Foto[] {
  return [c.perfil.foto, ...c.galeria.fotos];
}

/**
 * Huella de todo lo que se publica: textos, datos y los bytes de cada foto.
 * Excluye solo el bloque `legal.aprobacion`, que es donde se guarda la huella.
 * Cualquier cambio de contenido o de foto cambia el hash y obliga a reaprobar.
 */
export function hashContenido(c: Contenido, dirFotos: string): string {
  const { aprobacion: _omitido, ...legalSinAprobacion } = c.legal;
  const datos = { ...c, legal: legalSinAprobacion };
  const h = createHash("sha256").update(canonico(datos));
  for (const foto of fotosDe(c)) {
    if (foto.archivo === PENDIENTE) continue;
    h.update(`\0${foto.archivo}\0`);
    try {
      h.update(readFileSync(path.join(dirFotos, foto.archivo)));
    } catch {
      h.update("\0FALTA\0");
    }
  }
  return h.digest("hex");
}
