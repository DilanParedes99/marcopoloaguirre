// Revisa por qué no se ven las fotos. Uso: npm run diagnostico
// JavaScript plano y sin dependencias al inicio: funciona aunque falte sharp.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";

const raiz = process.cwd();
const fuente = process.env.CONTENT_SOURCE === "demo" ? "content-demo" : "content";
let problemas = 0;
const ok = (m) => console.log(`  OK     ${m}`);
const mal = (m, arreglo) => {
  problemas++;
  console.log(`  FALLA  ${m}`);
  if (arreglo) console.log(`         → ${arreglo}`);
};

console.log(`\nDiagnóstico de fotos (${fuente}/)\n`);

// 1. Node
const [mayor, menor] = process.versions.node.split(".").map(Number);
if (mayor > 22 || (mayor === 22 && menor >= 18)) ok(`Node ${process.versions.node}`);
else mal(`Node ${process.versions.node}`, "Instala Node 22.18 o superior (lo pide npm run build).");

// 2. sharp
try {
  const sharp = (await import("sharp")).default;
  ok(`sharp ${sharp.versions.sharp} cargado`);
} catch (e) {
  mal(`sharp no carga: ${e instanceof Error ? e.message.split("\n")[0] : e}`, "Ejecuta: npm install");
}

// 3. Fotos que pide el contenido
const leer = (n) => JSON.parse(readFileSync(path.join(raiz, fuente, n), "utf8"));
const pedidas = [];
try {
  pedidas.push({ archivo: leer("perfil.json").foto.archivo, perfil: "portada" });
  // Igual que scripts/optimize-images.mjs: la primera de la galería va destacada (3:2),
  // el resto en cuadrícula (1:1), y todas tienen además la vista ampliada ("detalle").
  leer("galeria.json").fotos.forEach((f, i) => {
    if (i === 0) pedidas.push({ archivo: f.archivo, perfil: "destacada" });
    pedidas.push({ archivo: f.archivo, perfil: "galeria" });
    pedidas.push({ archivo: f.archivo, perfil: "detalle" });
  });
} catch (e) {
  mal(`No se pudo leer ${fuente}/perfil.json o galeria.json: ${e instanceof Error ? e.message : e}`, "Revisa que el JSON sea válido (comas, comillas).");
}
const enCarpeta = existsSync(path.join(raiz, fuente, "fotos")) ? readdirSync(path.join(raiz, fuente, "fotos")) : [];
console.log(`\n  Archivos en ${fuente}/fotos/: ${enCarpeta.filter((f) => !f.startsWith(".")).join(", ") || "(ninguno)"}`);

let manifiesto = {};
const rutaManifiesto = path.join(raiz, "generated", "imagenes.json");
if (existsSync(rutaManifiesto)) manifiesto = JSON.parse(readFileSync(rutaManifiesto, "utf8"));
else mal("No existe generated/imagenes.json", "Lo crea npm run dev al arrancar; si falla, mira el error de sharp arriba.");

const revisadas = new Set();
for (const { archivo, perfil } of pedidas) {
  if (revisadas.has(`${perfil}:${archivo}`)) continue;
  revisadas.add(`${perfil}:${archivo}`);
  const etiqueta = `${perfil}: "${archivo}"`;
  if (archivo === "PENDIENTE") {
    console.log(`  --     ${etiqueta} (sin foto asignada)`);
    continue;
  }
  if (/[\\/]/.test(archivo)) {
    mal(etiqueta, `Solo el nombre, sin carpetas: copia la foto a ${fuente}/fotos/ y escribe "${path.basename(archivo)}".`);
    continue;
  }
  if (!enCarpeta.includes(archivo)) {
    const parecido = enCarpeta.find((f) => f.toLowerCase() === archivo.toLowerCase());
    mal(etiqueta, parecido ? `En la carpeta se llama "${parecido}": el nombre debe coincidir exactamente.` : `No está en ${fuente}/fotos/. ¿Hiciste git pull o copiaste el archivo?`);
    continue;
  }
  const variantes = manifiesto[archivo]?.[perfil]?.variantes?.webp ?? [];
  const faltan = variantes.filter((v) => !existsSync(path.join(raiz, "public", v.src)));
  if (variantes.length === 0) mal(`${etiqueta}: aún no se optimizó`, "Reinicia npm run dev (Ctrl+C y vuelve a ejecutarlo).");
  else if (faltan.length > 0) mal(`${etiqueta}: faltan ${faltan.length} variante(s) en public/fotos/`, "Reinicia npm run dev.");
  else ok(`${etiqueta} → ${variantes.length} tamaño(s) listos`);
}

// 4. ¿Hay un servidor viejo ocupando el puerto 3000?
const ocupado = await new Promise((resolve) => {
  const s = net.connect({ port: 3000, host: "127.0.0.1" }, () => {
    s.end();
    resolve(true);
  });
  s.on("error", () => resolve(false));
});
console.log("");
if (ocupado) {
  console.log("  AVISO  Ya hay algo corriendo en http://localhost:3000.");
  console.log("         Si es un npm run dev anterior, puede estar mostrando una versión vieja:");
  console.log("         ciérralo (Ctrl+C en su terminal) antes de volver a ejecutar npm run dev,");
  console.log("         y abre la dirección exacta que imprime Next (puede ser :3001).");
}

console.log(problemas === 0 ? "\nTodo en orden.\n" : `\n${problemas} problema(s). Corrígelos y vuelve a ejecutar npm run diagnostico.\n`);
process.exitCode = problemas === 0 ? 0 : 1;
