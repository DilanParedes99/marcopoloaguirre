import type { Contenido } from "../content/schema.ts";
import { PENDIENTE } from "../content/schema.ts";

/**
 * schema.org/Person para buscadores. Solo enlaza redes verificadas.
 * Es un bloque de datos (no se ejecuta), así que la CSP no lo necesita en script-src.
 */
export function DatosEstructurados({ c, url }: { c: Contenido; url: string }) {
  const sameAs = [c.redes.facebook, c.redes.instagram]
    .filter((r) => r.verificado && r.url !== PENDIENTE)
    .map((r) => r.url);
  const datos = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: `${c.perfil.nombre} ${c.perfil.apellidos}`,
    jobTitle: c.perfil.cargo,
    url,
    ...(sameAs.length > 0 && { sameAs }),
  };
  // Escapa "<" para que ningún texto del contenido pueda cerrar la etiqueta.
  const json = JSON.stringify(datos).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
