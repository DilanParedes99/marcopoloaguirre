// Imprime la huella del contenido actual para registrar la aprobación legal.
import path from "node:path";
import { hashContenido } from "../src/content/hash.ts";
import { cargarContenido } from "../src/content/load.ts";

const { contenido } = cargarContenido({ env: { CONTENT_MODE: "preview" } });
const hash = hashContenido(contenido, path.join(process.cwd(), "content", "fotos"));
console.log(hash);
console.error(
  "\nCopia este valor en content/legal.json → aprobacion.contenidoHash, junto con\n" +
    "aprobadoPor y fecha, SOLO después de revisar el contenido completo.",
);
