import type { Metadata } from "next";
import type { ReactNode } from "react";
import { contenido } from "../content/load.ts";
import { montserrat } from "./fonts.ts";
import "./globals.css";

export function generateMetadata(): Metadata {
  const { contenido: c, modo } = contenido();
  return {
    title: c.sitio.titulo,
    description: c.sitio.descripcion,
    // Una vista previa nunca se indexa (además de estar protegida en Vercel).
    robots: modo === "preview" ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-MX" className={montserrat.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
