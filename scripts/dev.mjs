// Servidor de desarrollo: optimiza las fotos, arranca `next dev` y vuelve a
// optimizar cada vez que cambia algo en content/ (o content-demo/), por
// ejemplo después de un `git pull` con fotos nuevas. Basta con recargar el
// navegador. Uso: node scripts/dev.mjs [--demo]
import { spawn } from "node:child_process";
import { watch } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { optimizar } from "./optimize-images.mjs";

if (process.argv.includes("--demo")) process.env.CONTENT_SOURCE = "demo";
const fuente = process.env.CONTENT_SOURCE === "demo" ? "content-demo" : "content";
const raiz = process.cwd();
const opciones = {
  dirContenido: path.join(raiz, fuente),
  dirSalida: path.join(raiz, "public", "fotos"),
  rutaManifiesto: path.join(raiz, "generated", "imagenes.json"),
};

let enCurso = Promise.resolve();
const regenerar = () => {
  enCurso = enCurso
    .then(() => optimizar(opciones))
    .catch((e) => console.error(`No se pudieron optimizar las fotos: ${e instanceof Error ? e.message : e}`));
  return enCurso;
};

await regenerar();

let espera;
watch(opciones.dirContenido, { recursive: true }, () => {
  clearTimeout(espera);
  espera = setTimeout(() => {
    console.log(`Cambió ${fuente}/: regenerando fotos…`);
    regenerar();
  }, 300);
});

// Llama al binario de Next con el mismo Node: funciona igual en Windows.
const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const hijo = spawn(process.execPath, [next, "dev", ...process.argv.slice(2).filter((a) => a !== "--demo")], {
  stdio: "inherit",
  env: process.env,
});
hijo.on("exit", (codigo) => process.exit(codigo ?? 0));
for (const senal of ["SIGINT", "SIGTERM"]) process.on(senal, () => hijo.kill(senal));
