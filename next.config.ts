import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  // La exportación estática no tiene optimizador de imágenes en tiempo de
  // ejecución; las variantes se generan en el build (entregable 3).
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
};

export default config;
