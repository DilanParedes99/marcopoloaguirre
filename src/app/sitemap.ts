import type { MetadataRoute } from "next";
import { contenido } from "../content/load.ts";
import { PENDIENTE } from "../content/schema.ts";
import { urlBase } from "../content/sitio.ts";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const { modo, contenido: c } = contenido();
  if (modo === "preview") return [];
  const fecha = c.legal.aprobacion.fecha;
  return [{ url: new URL("/", urlBase()).toString(), ...(fecha !== PENDIENTE && { lastModified: fecha }) }];
}
