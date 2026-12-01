// Servidor de desarrollo: optimiza las fotos, arranca `next dev` y vuelve a
// optimizar cada vez que cambia algo en content/ (o content-demo/) o el propio
// optimizador, por ejemplo después de un `git pull`. Basta con recargar el
// navegador. Uso: node scripts/dev.mjs [--demo]
import { spawn } from "node:child_process";
import { watch } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

if (process.argv.includes("--demo")) process.env.CONTENT_SOURCE = "demo";
const fuente = process.env.CONTENT_SOURCE === "demo" ? "content-demo" : "content";
const raiz = process.cwd();
const opciones = {
  dirContenido: path.join(raiz, fuente),
  dirSalida: path.join(raiz, "public", "fotos"),
  rutaManifiesto: path.join(raiz, "generated", "imagenes.json"),
};

// Se importa en cada regeneración (con un parámetro que evita la caché de
// módulos): si un `git pull` cambia el optimizador mientras el servidor corre,
// se usa la versión nueva y no la que quedó en memoria al arrancar.
const rutaOptimizador = new URL("./optimize-images.mjs", import.meta.url);
const cargarOptimizador = async () => (await import(`${rutaOptimizador.href}?v=${Date.now()}`)).optimizar;

let enCurso = Promise.resolve();
const regenerar = () => {
  enCurso = enCurso
    .then(cargarOptimizador)
    .then((optimizar) => optimizar(opciones))
    .catch((e) => console.error(`No se pudieron optimizar las fotos: ${e instanceof Error ? e.message : e}`));
  return enCurso;
};

await regenerar();

let espera;
const alCambiar = (que) => () => {
  clearTimeout(espera);
  espera = setTimeout(() => {
    console.log(`Cambió ${que}: regenerando fotos…`);
    regenerar();
  }, 300);
};
watch(opciones.dirContenido, { recursive: true }, alCambiar(`${fuente}/`));
// Rutas de Windows con espacios: fileURLToPath las decodifica bien.
watch(path.dirname(fileURLToPath(import.meta.url)), (_evento, archivo) => {
  if (archivo === "optimize-images.mjs") alCambiar("el optimizador")();
});

// Llama al binario de Next con el mismo Node: funciona igual en Windows.
const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const hijo = spawn(process.execPath, [next, "dev", ...process.argv.slice(2).filter((a) => a !== "--demo")], {
  stdio: "inherit",
  env: process.env,
});
hijo.on("exit", (codigo) => process.exit(codigo ?? 0));
for (const senal of ["SIGINT", "SIGTERM"]) process.on(senal, () => hijo.kill(senal));
