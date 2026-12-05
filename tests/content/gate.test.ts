import { writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { cargarContenido, ErrorDeContenido } from "../../src/content/load.ts";
import { resolverModo } from "../../src/content/mode.ts";
import { aprobar, contenidoCompleto, escribir, HOY, PREVIEW, PROD } from "./helpers.ts";

function problemasDe(fn: () => unknown): string[] {
  try {
    fn();
  } catch (e) {
    if (e instanceof ErrorDeContenido) return e.problemas.map((p) => p.ruta);
    throw e;
  }
  throw new Error("Se esperaba un ErrorDeContenido");
}

/** Contenido completo, escrito y aprobado. */
function listo() {
  const base = contenidoCompleto();
  const dir = escribir(base);
  const aprobado = aprobar(base, dir);
  const dirFinal = escribir(aprobado);
  return { aprobado, dir: dirFinal };
}

describe("modo de validación", () => {
  it.each([
    [{ VERCEL_ENV: "production", CONTENT_MODE: "preview" }, "production"],
    [{ VERCEL_ENV: "preview" }, "preview"],
    [{ VERCEL_ENV: "preview", CONTENT_MODE: "production" }, "production"],
    [{ CONTENT_MODE: "preview" }, "preview"],
    [{ NODE_ENV: "development" }, "preview"],
    [{ NODE_ENV: "production" }, "production"],
    [{}, "production"],
    [{ VERCEL_ENV: "staging" }, "production"],
  ] as const)("%j → %s", (env, esperado) => {
    expect(resolverModo(env)).toBe(esperado);
  });

  it("rechaza un CONTENT_MODE desconocido", () => {
    expect(() => resolverModo({ CONTENT_MODE: "prod" })).toThrow(/no es válido/);
  });
});

describe("contenido del repositorio", () => {
  const dir = path.join(process.cwd(), "content");

  it("es válido para vista previa", () => {
    const r = cargarContenido({ dir, env: PREVIEW, hoy: HOY });
    expect(r.modo).toBe("preview");
  });

  it("producción construye solo con la aprobación legal registrada y vigente", () => {
    // No se fijan otros campos: el contenido real cambia a medida que se captura.
    const { contenido } = cargarContenido({ dir, env: PREVIEW, hoy: HOY });
    if (contenido.legal.aprobacion.contenidoHash === "PENDIENTE") {
      const rutas = problemasDe(() => cargarContenido({ dir, env: PROD, hoy: HOY }));
      expect(rutas).toContain("legal.aprobacion.contenidoHash");
    } else {
      // Con aprobación registrada: o construye, o lo único pendiente es volver a
      // aprobar porque el contenido cambió (esperado mientras se edita).
      let rutas: string[] = [];
      try {
        cargarContenido({ dir, env: PROD, hoy: new Date() });
      } catch (e) {
        if (!(e instanceof ErrorDeContenido)) throw e;
        rutas = e.problemas.map((p) => p.ruta);
      }
      expect(rutas.filter((r) => r !== "legal.aprobacion.contenidoHash")).toEqual([]);
    }
  });
});

describe("gate de producción", () => {
  it("acepta contenido completo y aprobado", () => {
    const { dir } = listo();
    const r = cargarContenido({ dir, env: PROD, hoy: HOY });
    expect(r.pendientes).toEqual([]);
  });

  it("detecta PENDIENTE dentro de un texto", () => {
    const { aprobado } = listo();
    aprobado.biografia.texto = "Nació en Morelia. PENDIENTE: año.";
    const dir = escribir(aprobado);
    expect(problemasDe(() => cargarContenido({ dir, env: PROD, hoy: HOY }))).toContain("biografia.texto");
  });

  it("exige reaprobar si cambia un texto", () => {
    const { aprobado } = listo();
    aprobado.acciones.items[0]!.titulo = "Título editado después de aprobar";
    const dir = escribir(aprobado);
    expect(problemasDe(() => cargarContenido({ dir, env: PROD, hoy: HOY }))).toEqual([
      "legal.aprobacion.contenidoHash",
    ]);
  });

  it("exige reaprobar si se reemplaza una foto", () => {
    const { dir } = listo();
    writeFileSync(path.join(dir, "fotos", "g1.jpg"), "otra foto");
    expect(problemasDe(() => cargarContenido({ dir, env: PROD, hoy: HOY }))).toEqual([
      "legal.aprobacion.contenidoHash",
    ]);
  });

  it("no exige reaprobar por cambios solo de formato", () => {
    const { aprobado, dir } = listo();
    writeFileSync(path.join(dir, "biografia.json"), JSON.stringify(aprobado.biografia));
    expect(() => cargarContenido({ dir, env: PROD, hoy: HOY })).not.toThrow();
  });

  it("falla si falta el archivo de una foto", () => {
    const base = contenidoCompleto();
    const dir = escribir(aprobar(base, escribir(base)), { "portada.jpg": "A" });
    expect(problemasDe(() => cargarContenido({ dir, env: PROD, hoy: HOY }))).toContain(
      "galeria.fotos[0].archivo",
    );
  });

  it("bloquea datos marcados como no verificados", () => {
    const { aprobado } = listo();
    aprobado.trayectoria.items[0]!.verificado = false;
    aprobado.redes.instagram.verificado = false;
    const dir = escribir(aprobar(aprobado, escribir(aprobado)));
    expect(problemasDe(() => cargarContenido({ dir, env: PROD, hoy: HOY }))).toEqual([
      "trayectoria.items[0].verificado",
      "redes.instagram.verificado",
    ]);
  });

  it("falla si la aprobación tiene fecha futura", () => {
    const { aprobado } = listo();
    aprobado.legal.aprobacion.fecha = "2026-12-31";
    const dir = escribir(aprobado);
    expect(problemasDe(() => cargarContenido({ dir, env: PROD, hoy: HOY }))).toContain(
      "legal.aprobacion.fecha",
    );
  });

  it("informa todos los problemas a la vez", () => {
    const c = contenidoCompleto();
    c.redes.facebook.url = "PENDIENTE";
    c.legal.responsable = "PENDIENTE";
    const rutas = problemasDe(() => cargarContenido({ dir: escribir(c), env: PROD, hoy: HOY }));
    expect(rutas).toEqual(
      expect.arrayContaining(["redes.facebook.url", "legal.responsable", "legal.aprobacion.contenidoHash"]),
    );
  });
});
