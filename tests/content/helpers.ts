import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { hashContenido } from "../../src/content/hash.ts";
import { ARCHIVOS, contenidoSchema, type Contenido } from "../../src/content/schema.ts";

export const HOY = new Date("2026-11-29T12:00:00Z");

/** Contenido completo y ficticio, listo para producción salvo la aprobación. */
export function contenidoCompleto(): Contenido {
  const foto = (archivo: string, alt: string) => ({
    archivo,
    alt,
    credito: "Equipo de prueba",
    autorizacion: { otorgadaPor: "Persona de prueba", fecha: "2026-11-01", referencia: "Oficio de prueba 1" },
  });
  return {
    sitio: { url: "https://ejemplo.mx", titulo: "Nombre de prueba", descripcion: "Descripción de prueba." },
    perfil: { nombre: "Nombre", apellidos: "Apellidos", cargo: "Cargo de prueba", foto: foto("portada.jpg", "Retrato de prueba"), verificado: true },
    biografia: { texto: "Texto biográfico de prueba.", verificado: true },
    trayectoria: { items: [{ inicio: 2018, fin: 2021, cargo: "Cargo A", partido: "Partido A", verificado: true }] },
    acciones: {
      items: [
        {
          fecha: "2026-03-12",
          titulo: "Acción de prueba",
          descripcion: "Descripción de prueba.",
          rol: "autor",
          fuente: { nombre: "Fuente de prueba", url: "https://ejemplo.mx/fuente" },
          verificado: true,
        },
      ],
    },
    galeria: { fotos: [foto("g1.jpg", "Foto de prueba en un evento")] },
    redes: {
      facebook: { url: "https://www.facebook.com/prueba", verificado: true },
      instagram: { url: "https://www.instagram.com/prueba", verificado: true },
    },
    legal: {
      responsable: "Responsable de prueba",
      fuentePago: "Pago de prueba",
      avisoLegal: "Aviso de prueba.",
      aprobacion: { aprobadoPor: "Aprobador de prueba", fecha: "2026-11-28", contenidoHash: "PENDIENTE" },
    },
  };
}

/** Escribe el contenido y sus fotos en un directorio temporal. */
export function escribir(c: unknown, fotos: Record<string, string> = { "portada.jpg": "A", "g1.jpg": "B" }): string {
  const dir = mkdtempSync(path.join(tmpdir(), "contenido-"));
  const obj = c as Record<string, unknown>;
  for (const [clave, archivo] of Object.entries(ARCHIVOS)) {
    writeFileSync(path.join(dir, archivo), JSON.stringify(obj[clave], null, 2));
  }
  mkdirSync(path.join(dir, "fotos"));
  for (const [nombre, bytes] of Object.entries(fotos)) {
    writeFileSync(path.join(dir, "fotos", nombre), bytes);
  }
  return dir;
}

/** Firma la aprobación con el hash del contenido tal como quedó en `dir`. */
export function aprobar(c: Contenido, dir: string): Contenido {
  const hash = hashContenido(contenidoSchema.parse(c), path.join(dir, "fotos"));
  return { ...c, legal: { ...c.legal, aprobacion: { ...c.legal.aprobacion, contenidoHash: hash } } };
}

export const PROD = { CONTENT_MODE: "production" } as const;
export const PREVIEW = { CONTENT_MODE: "preview" } as const;
