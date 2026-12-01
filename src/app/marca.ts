import { readFile } from "node:fs/promises";
import path from "node:path";

// Satori (next/og) no lee woff2; usamos los .woff del mismo paquete.
const archivo = (peso: number) =>
  path.join(process.cwd(), "node_modules", "@fontsource", "montserrat", "files", `montserrat-latin-${peso}-normal.woff`);

export async function fuentesOg() {
  const [n400, n700, n900] = await Promise.all([readFile(archivo(400)), readFile(archivo(700)), readFile(archivo(900))]);
  return [
    { name: "Montserrat", data: n400, weight: 400 as const, style: "normal" as const },
    { name: "Montserrat", data: n700, weight: 700 as const, style: "normal" as const },
    { name: "Montserrat", data: n900, weight: 900 as const, style: "normal" as const },
  ];
}

export const GUINDA = "#820D17";
export const BLANCO = "#FFFFFF";
