// Escribe una Content-Security-Policy por página en out/**/*.html.
//
// Next.js (exportación estática) mete scripts en línea con el payload de
// React. En lugar de permitir 'unsafe-inline', se calcula el sha256 de cada
// uno y solo esos pueden ejecutarse. Va en <meta> porque los hashes cambian
// en cada build y vercel.json es estático. Lo que <meta> no admite
// (frame-ancestors) va como cabecera en vercel.json.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_EN_LINEA = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

/** Hashes 'sha256-…' de los scripts en línea ejecutables (sin src ni JSON). */
export function hashesDeScripts(html) {
  const hashes = new Set();
  for (const [, atributos, cuerpo] of html.matchAll(SCRIPT_EN_LINEA)) {
    if (/\bsrc\s*=/i.test(atributos)) continue;
    const tipo = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(atributos)?.[1]?.toLowerCase();
    if (tipo && tipo !== "text/javascript" && tipo !== "module") continue; // JSON-LD, etc.
    hashes.add(`'sha256-${createHash("sha256").update(cuerpo, "utf8").digest("base64")}'`);
  }
  return [...hashes].sort();
}

export function politica(hashes) {
  return [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(" ")}`.trim(),
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

const META_EXISTENTE = /<meta http-equiv="Content-Security-Policy"[^>]*>/i;

/** Inserta (o reemplaza) la meta CSP como primer hijo de <head>, antes de cualquier script. */
export function insertarCsp(html) {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${politica(hashesDeScripts(html))}"/>`;
  if (META_EXISTENTE.test(html)) return html.replace(META_EXISTENTE, meta);
  const conCharset = html.replace(/(<head[^>]*>\s*<meta charSet="utf-8"\/>)/i, `$1${meta}`);
  if (conCharset !== html) return conCharset;
  const conHead = html.replace(/(<head[^>]*>)/i, `$1${meta}`);
  if (conHead === html) throw new Error("No se encontró <head> para insertar la CSP");
  return conHead;
}

function* html(dir) {
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) yield* html(p);
    else if (n.endsWith(".html")) yield p;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = path.join(process.cwd(), "out");
  let n = 0;
  for (const archivo of html(out)) {
    writeFileSync(archivo, insertarCsp(readFileSync(archivo, "utf8")));
    n++;
  }
  if (n === 0) throw new Error("No hay HTML en out/: ¿corrió next build?");
  console.log(`CSP escrita en ${n} página(s).`);
}
