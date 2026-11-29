import { readFileSync } from "node:fs";
import path from "node:path";
import { resolverModo, type Modo } from "./mode.ts";
import { reglasProduccion, type Problema } from "./rules.ts";
import { ARCHIVOS, contenidoSchema, type Contenido } from "./schema.ts";

export class ErrorDeContenido extends Error {
  readonly problemas: readonly Problema[];
  constructor(titulo: string, problemas: readonly Problema[]) {
    const lista = problemas.map((p) => `  - ${p.ruta || "(raíz)"}: ${p.mensaje}`).join("\n");
    super(`${titulo}\n${lista}`);
    this.name = "ErrorDeContenido";
    this.problemas = problemas;
  }
}

export type Resultado = {
  contenido: Contenido;
  modo: Modo;
  /** Problemas de producción. En preview se informan, no bloquean. */
  pendientes: readonly Problema[];
};

type Opciones = {
  dir?: string;
  env?: Readonly<Record<string, string | undefined>>;
  hoy?: Date;
};

function leerJson(dir: string, archivo: string): unknown {
  const ruta = path.join(dir, archivo);
  try {
    return JSON.parse(readFileSync(ruta, "utf8"));
  } catch (e) {
    const motivo = e instanceof Error ? e.message : String(e);
    throw new ErrorDeContenido(`No se pudo leer content/${archivo}`, [{ ruta: archivo, mensaje: motivo }]);
  }
}

export function cargarContenido(opciones: Opciones = {}): Resultado {
  const dir = opciones.dir ?? path.join(process.cwd(), "content");
  const modo = resolverModo(opciones.env ?? process.env);

  const crudo = Object.fromEntries(
    Object.entries(ARCHIVOS).map(([clave, archivo]) => [clave, leerJson(dir, archivo)]),
  );

  const r = contenidoSchema.safeParse(crudo);
  if (!r.success) {
    const problemas = r.error.issues.map((i) => ({
      ruta: i.path.map(String).join("."),
      mensaje: i.message,
    }));
    throw new ErrorDeContenido("El contenido no tiene la estructura esperada:", problemas);
  }

  const pendientes = reglasProduccion(r.data, path.join(dir, "fotos"), opciones.hoy ?? new Date());
  if (modo === "production" && pendientes.length > 0) {
    throw new ErrorDeContenido(
      `El contenido no está listo para producción (${pendientes.length} problema(s)). ` +
        "Para una vista previa usa CONTENT_MODE=preview.",
      pendientes,
    );
  }

  return { contenido: r.data, modo, pendientes };
}

let cache: Resultado | undefined;

/** Versión con caché para las páginas: el build lee y valida una sola vez. */
export function contenido(): Resultado {
  cache ??= cargarContenido();
  return cache;
}

