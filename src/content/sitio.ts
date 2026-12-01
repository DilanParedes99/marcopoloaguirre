import { contenido } from "./load.ts";
import { PENDIENTE } from "./schema.ts";

/**
 * URL base absoluta para metadatos (canonical, Open Graph, sitemap).
 * Producción exige sitio.url real (gate). En vista previa sin URL definitiva, y
 * siempre con datos de prueba, se usa la URL del despliegue de Vercel o localhost.
 */
export function urlBase(): URL {
  const { contenido: c, fuente } = contenido();
  // Los datos de prueba nunca usan su sitio.url (example.com): apuntan al despliegue.
  if (fuente === "real" && c.sitio.url !== PENDIENTE) return new URL(c.sitio.url);
  const vercel = process.env.VERCEL_URL;
  return new URL(vercel ? `https://${vercel}` : "http://localhost:3000");
}

export const nombreCompleto = () => {
  const { contenido: c } = contenido();
  return `${c.perfil.nombre} ${c.perfil.apellidos}`;
};
