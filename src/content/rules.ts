import { existsSync } from "node:fs";
import path from "node:path";
import { fotosDe, hashContenido } from "./hash.ts";
import type { Contenido } from "./schema.ts";
import { PENDIENTE } from "./schema.ts";

export type Problema = { ruta: string; mensaje: string };

/** Recorre el contenido y devuelve la ruta de cada texto que contiene PENDIENTE. */
export function buscarPendientes(valor: unknown, ruta = ""): Problema[] {
  if (typeof valor === "string") {
    return valor.includes(PENDIENTE) ? [{ ruta, mensaje: "Dato pendiente" }] : [];
  }
  if (Array.isArray(valor)) {
    return valor.flatMap((v, i) => buscarPendientes(v, `${ruta}[${i}]`));
  }
  if (valor !== null && typeof valor === "object") {
    return Object.entries(valor).flatMap(([k, v]) =>
      buscarPendientes(v, ruta === "" ? k : `${ruta}.${k}`),
    );
  }
  return [];
}

/** Ruta de cada objeto marcado con `verificado: false`. */
export function buscarSinVerificar(valor: unknown, ruta = ""): Problema[] {
  if (Array.isArray(valor)) return valor.flatMap((v, i) => buscarSinVerificar(v, `${ruta}[${i}]`));
  if (valor === null || typeof valor !== "object") return [];
  const obj = valor as Record<string, unknown>;
  const propios: Problema[] =
    obj.verificado === false ? [{ ruta: ruta === "" ? "verificado" : `${ruta}.verificado`, mensaje: "Dato sin verificar" }] : [];
  return propios.concat(
    Object.entries(obj).flatMap(([k, v]) => buscarSinVerificar(v, ruta === "" ? k : `${ruta}.${k}`)),
  );
}

/**
 * Reglas que solo aplican a producción. Devuelve la lista completa de
 * problemas (no se detiene en el primero) para que el equipo los corrija
 * de una vez.
 */
export function reglasProduccion(c: Contenido, dirFotos: string, hoy: Date): Problema[] {
  const problemas = [...buscarPendientes(c), ...buscarSinVerificar(c)];

  fotosDe(c).forEach((foto, i) => {
    if (foto.archivo === PENDIENTE) return;
    if (!existsSync(path.join(dirFotos, foto.archivo))) {
      const ruta = i === 0 ? "perfil.foto.archivo" : `galeria.fotos[${i - 1}].archivo`;
      problemas.push({ ruta, mensaje: `No existe content/fotos/${foto.archivo}` });
    }
  });

  const { aprobacion } = c.legal;
  if (aprobacion.fecha !== PENDIENTE) {
    const hoyIso = hoy.toISOString().slice(0, 10);
    if (aprobacion.fecha > hoyIso) {
      problemas.push({ ruta: "legal.aprobacion.fecha", mensaje: "La fecha de aprobación está en el futuro" });
    }
  }
  if (aprobacion.contenidoHash !== PENDIENTE) {
    const actual = hashContenido(c, dirFotos);
    if (aprobacion.contenidoHash !== actual) {
      problemas.push({
        ruta: "legal.aprobacion.contenidoHash",
        mensaje:
          "El contenido cambió después de la aprobación legal. Revísalo, ejecuta `npm run content:hash` y actualiza la aprobación.",
      });
    }
  }

  return problemas;
}
