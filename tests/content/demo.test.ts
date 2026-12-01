import { describe, expect, it } from "vitest";
import { cargarContenido, ErrorDeContenido } from "../../src/content/load.ts";
import { resolverFuente } from "../../src/content/mode.ts";
import { buscarPendientes } from "../../src/content/rules.ts";
import { HOY } from "./helpers.ts";

const DEMO = { CONTENT_SOURCE: "demo" } as const;

describe("contenido de prueba (content-demo/)", () => {
  it("carga desde content-demo en vista previa", () => {
    const r = cargarContenido({ env: { ...DEMO, CONTENT_MODE: "preview" }, hoy: HOY });
    expect(r.fuente).toBe("demo");
    expect(r.modo).toBe("preview");
  });

  it("llena todas las secciones (solo la aprobación legal queda pendiente)", () => {
    const r = cargarContenido({ env: { ...DEMO, CONTENT_MODE: "preview" }, hoy: HOY });
    expect(buscarPendientes(r.contenido).map((p) => p.ruta)).toEqual(["legal.aprobacion.contenidoHash"]);
  });

  it("todas sus fuentes apuntan a example.com", () => {
    const { contenido } = cargarContenido({ env: { ...DEMO, CONTENT_MODE: "preview" }, hoy: HOY });
    for (const a of contenido.acciones.items) {
      expect(new URL(a.fuente.url).hostname).toBe("example.com");
    }
  });

  it.each([
    [{ ...DEMO }],
    [{ ...DEMO, CONTENT_MODE: "production" }],
    [{ ...DEMO, VERCEL_ENV: "production" }],
    [{ ...DEMO, VERCEL_ENV: "production", CONTENT_MODE: "preview" }],
  ])("nunca construye en producción: %j", (env) => {
    expect(() => cargarContenido({ env, hoy: HOY })).toThrow(ErrorDeContenido);
  });

  it("se permite en previews de Vercel y en next dev", () => {
    expect(cargarContenido({ env: { ...DEMO, VERCEL_ENV: "preview" }, hoy: HOY }).fuente).toBe("demo");
    expect(cargarContenido({ env: { ...DEMO, NODE_ENV: "development" }, hoy: HOY }).fuente).toBe("demo");
  });

  it("sin CONTENT_SOURCE se usa el contenido real", () => {
    expect(resolverFuente({})).toBe("real");
    const r = cargarContenido({ env: { CONTENT_MODE: "preview" }, hoy: HOY });
    expect(r.fuente).toBe("real");
    expect(r.contenido.legal.fuentePago).toContain("PENDIENTE");
  });

  it("rechaza un CONTENT_SOURCE desconocido", () => {
    expect(() => resolverFuente({ CONTENT_SOURCE: "prueba" })).toThrow(/no es válido/);
  });
});
