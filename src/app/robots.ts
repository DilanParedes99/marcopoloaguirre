import type { MetadataRoute } from "next";
import { contenido } from "../content/load.ts";
import { urlBase } from "../content/sitio.ts";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const { modo } = contenido();
  if (modo === "preview") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: new URL("/sitemap.xml", urlBase()).toString() };
}
