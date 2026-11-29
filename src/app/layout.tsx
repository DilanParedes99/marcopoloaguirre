import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { contenido } from "../content/load.ts";
import { PENDIENTE } from "../content/schema.ts";
import { urlBase } from "../content/sitio.ts";
import { montserrat } from "./fonts.ts";
import "./globals.css";

export function generateMetadata(): Metadata {
  const { contenido: c, modo } = contenido();
  const indexable = modo === "production";
  return {
    metadataBase: urlBase(),
    title: c.sitio.titulo,
    description: c.sitio.descripcion,
    // La URL canónica solo existe en producción: una preview no debe declararse canónica.
    ...(indexable && c.sitio.url !== PENDIENTE && { alternates: { canonical: "/" } }),
    openGraph: {
      type: "profile",
      locale: "es_MX",
      url: "/",
      siteName: c.sitio.titulo,
      title: c.sitio.titulo,
      description: c.sitio.descripcion,
      firstName: c.perfil.nombre,
      lastName: c.perfil.apellidos,
    },
    twitter: { card: "summary_large_image", title: c.sitio.titulo, description: c.sitio.descripcion },
    // Una vista previa nunca se indexa (además de estar protegida en Vercel).
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
    formatDetection: { telephone: false, email: false, address: false },
  };
}

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-MX" className={montserrat.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
