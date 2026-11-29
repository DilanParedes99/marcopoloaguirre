// Valida content/ antes de `next build`. Sale con código 1 si el contenido
// no cumple el esquema o, en producción, si quedan pendientes.
import { cargarContenido, ErrorDeContenido } from "../src/content/load.ts";

try {
  const { modo, pendientes } = cargarContenido();
  if (modo === "preview" && pendientes.length > 0) {
    console.warn(`Contenido válido para VISTA PREVIA, con ${pendientes.length} pendiente(s):`);
    for (const p of pendientes) console.warn(`  - ${p.ruta}: ${p.mensaje}`);
  } else {
    console.log(`Contenido válido (modo ${modo}).`);
  }
} catch (e) {
  if (e instanceof ErrorDeContenido) {
    console.error(e.message);
    process.exit(1);
  }
  throw e;
}
