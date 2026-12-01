// Sirve out/ como lo haría Vercel: mismas cabeceras de vercel.json, barra final
// (trailingSlash), 404.html y tipos de contenido. Para pruebas y Lighthouse.
// Uso: node scripts/servir.mjs [puerto=4173]
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { createBrotliCompress, createGzip } from "node:zlib";

const raiz = path.resolve(process.cwd(), "out");
const puerto = Number(process.argv[2] ?? 4173);
const vercel = JSON.parse(readFileSync(path.join(process.cwd(), "vercel.json"), "utf8"));

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".woff2": "font/woff2",
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

// "/fotos/(.*)" → /^\/fotos\/(.*)$/ (la sintaxis de vercel.json que usamos).
const escapar = (t) => t.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const reglas = vercel.headers.map((r) => ({
  patron: new RegExp(`^${r.source.split("(.*)").map(escapar).join("(.*)")}$`),
  cabeceras: r.headers,
}));

function archivoPara(ruta) {
  const destino = path.join(raiz, ruta);
  if (!destino.startsWith(raiz)) return null; // sin salir de out/
  if (existsSync(destino) && statSync(destino).isFile()) return destino;
  const indice = path.join(destino, "index.html");
  if (existsSync(indice)) return indice;
  return null;
}

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  let ruta;
  try {
    ruta = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  for (const regla of reglas) {
    if (regla.patron.test(ruta)) for (const { key, value } of regla.cabeceras) res.setHeader(key, value);
  }
  // trailingSlash: /galeria → /galeria/ si es una carpeta con index.html
  if (!ruta.endsWith("/") && !path.extname(ruta) && existsSync(path.join(raiz, ruta, "index.html"))) {
    res.writeHead(308, { Location: `${ruta}/${url.search}` }).end();
    return;
  }
  const archivo = archivoPara(ruta);
  if (!archivo) {
    res.writeHead(404, { "Content-Type": TIPOS[".html"] });
    createReadStream(path.join(raiz, "404.html")).pipe(res);
    return;
  }
  if (!res.hasHeader("Content-Type")) res.setHeader("Content-Type", TIPOS[path.extname(archivo)] ?? "application/octet-stream");
  // Comprime el texto como Vercel (brotli o gzip); imágenes y fuentes ya vienen comprimidas.
  const tipo = String(res.getHeader("Content-Type"));
  const comprimible = /^(text\/|application\/(json|xml))/.test(tipo);
  const acepta = String(req.headers["accept-encoding"] ?? "");
  res.setHeader("Vary", "Accept-Encoding");
  if (comprimible && /\bbr\b/.test(acepta)) {
    res.writeHead(200, { "Content-Encoding": "br" });
    createReadStream(archivo).pipe(createBrotliCompress()).pipe(res);
  } else if (comprimible && /\bgzip\b/.test(acepta)) {
    res.writeHead(200, { "Content-Encoding": "gzip" });
    createReadStream(archivo).pipe(createGzip()).pipe(res);
  } else {
    res.writeHead(200);
    createReadStream(archivo).pipe(res);
  }
}).listen(puerto, () => console.log(`Sirviendo out/ en http://localhost:${puerto}`));
