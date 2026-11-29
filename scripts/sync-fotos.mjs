// Copia las fotos de la fuente activa (content/ o content-demo/) a public/fotos/
// para que Next las sirva. JavaScript plano a propósito: funciona con cualquier
// Node 20+ y en Windows. En el entregable 3 este paso genera las variantes
// optimizadas (AVIF/WebP) en lugar de copiar.
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";

const fuente = process.env.CONTENT_SOURCE === "demo" ? "content-demo" : "content";
const origen = path.join(process.cwd(), fuente, "fotos");
const destino = path.join(process.cwd(), "public", "fotos");

rmSync(destino, { recursive: true, force: true });
mkdirSync(destino, { recursive: true });
if (existsSync(origen)) {
  cpSync(origen, destino, { recursive: true, filter: (f) => !path.basename(f).startsWith(".") });
}
console.log(`Fotos de ${fuente}/fotos → public/fotos`);
