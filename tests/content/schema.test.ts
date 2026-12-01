import { describe, expect, it } from "vitest";
import { contenidoSchema } from "../../src/content/schema.ts";
import { contenidoCompleto } from "./helpers.ts";

type C = ReturnType<typeof contenidoCompleto>;

function errores(mutar: (c: C) => void): string[] {
  const c = contenidoCompleto() as unknown as C;
  mutar(c);
  const r = contenidoSchema.safeParse(c);
  return r.success ? [] : r.error.issues.map((i) => i.path.join("."));
}

describe("esquema de contenido", () => {
  it("acepta el contenido completo de ejemplo", () => {
    expect(errores(() => {})).toEqual([]);
  });

  it.each<[string, (c: C) => void, string]>([
    ["fuente con otro protocolo", (c) => { c.acciones.items[0]!.fuente.url = "ftp://ejemplo.mx/doc"; }, "acciones.items.0.fuente.url"],
    ["fuente que no es URL", (c) => { c.acciones.items[0]!.fuente.url = "gaceta del congreso"; }, "acciones.items.0.fuente.url"],
    ["rol desconocido", (c) => { (c.acciones.items[0] as { rol: string }).rol = "promotor"; }, "acciones.items.0.rol"],
    ['rol "otro" sin detalle', (c) => { c.acciones.items[0]!.rol = "otro"; }, "acciones.items.0.rolDetalle"],
    ["fecha inválida", (c) => { c.acciones.items[0]!.fecha = "12/03/2026"; }, "acciones.items.0.fecha"],
    ["sin acciones", (c) => { c.acciones.items = []; }, "acciones.items"],
    ["fin antes de inicio", (c) => { c.trayectoria.items[0]!.fin = 2010; }, "trayectoria.items.0.fin"],
    ["año como texto", (c) => { (c.trayectoria.items[0] as { inicio: unknown }).inicio = "2018"; }, "trayectoria.items.0.inicio"],
    ["alt igual al archivo", (c) => { c.galeria.fotos[0]!.alt = "g1.jpg"; }, "galeria.fotos.0.alt"],
    ["alt vacío", (c) => { c.galeria.fotos[0]!.alt = "  "; }, "galeria.fotos.0.alt"],
    ["archivo con ruta", (c) => { c.galeria.fotos[0]!.archivo = "../secreto.jpg"; }, "galeria.fotos.0.archivo"],
    ["archivo con carpetas", (c) => { c.galeria.fotos[0]!.archivo = "../../assets/img/galeria/1.jpg"; }, "galeria.fotos.0.archivo"],
    ["archivo con barra invertida", (c) => { c.galeria.fotos[0]!.archivo = "fotos\\1.jpg"; }, "galeria.fotos.0.archivo"],
    ["archivo en mayúsculas", (c) => { c.galeria.fotos[0]!.archivo = "Foto.JPG"; }, "galeria.fotos.0.archivo"],
    ["foto sin autorización", (c) => { delete (c.galeria.fotos[0] as { autorizacion?: unknown }).autorizacion; }, "galeria.fotos.0.autorizacion"],
    ["Facebook en otro dominio", (c) => { c.redes.facebook.url = "https://facebook.com.ejemplo.mx/x"; }, "redes.facebook.url"],
    ["Instagram con http", (c) => { c.redes.instagram.url = "http://instagram.com/x"; }, "redes.instagram.url"],
    ["sin estado de verificación", (c) => { delete (c.trayectoria.items[0] as { verificado?: boolean }).verificado; }, "trayectoria.items.0.verificado"],
    ["fuente de verificación que no es URL", (c) => { c.biografia.fuentes = ["wikipedia"]; }, "biografia.fuentes.0"],
    ["biografía de más de 120 palabras", (c) => { c.biografia.texto = "palabra ".repeat(121); }, "biografia.texto"],
    ["campo no previsto", (c) => { (c.perfil as Record<string, unknown>).lema = "x"; }, "perfil"],
    ["dirección del sitio en Facebook", (c) => { c.sitio.url = "https://www.facebook.com/MarcoPoloAguirreChavez"; }, "sitio.url"],
    ["dirección del sitio con ruta", (c) => { c.sitio.url = "https://ejemplo.mx/landing"; }, "sitio.url"],
    ["hash mal formado", (c) => { c.legal.aprobacion.contenidoHash = "abc"; }, "legal.aprobacion.contenidoHash"],
  ])("rechaza %s", (_nombre, mutar, ruta) => {
    expect(errores(mutar)).toContain(ruta);
  });

  it.each<[string, (c: C) => void]>([
    ["subdominio de Facebook", (c) => { c.redes.facebook.url = "https://m.facebook.com/prueba"; }],
    ["fuente oficial con http", (c) => { c.acciones.items[0]!.fuente.url = "http://congresomich.gob.mx/file/x.pdf"; }],
    ['voto con detalle', (c) => { c.acciones.items[0]!.rol = "voto"; c.acciones.items[0]!.rolDetalle = "a favor"; }],
    ['cargo "actual"', (c) => { c.trayectoria.items[0]!.fin = "actual"; }],
    ["PENDIENTE en cualquier dato", (c) => { c.redes.instagram.url = "PENDIENTE"; c.acciones.items[0]!.fecha = "PENDIENTE"; }],
  ])("acepta %s", (_nombre, mutar) => {
    expect(errores(mutar)).toEqual([]);
  });
});
