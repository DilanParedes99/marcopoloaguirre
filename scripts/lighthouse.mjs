// Lighthouse móvil sobre el build de out/ (servido con las cabeceras de vercel.json).
// Uso: npm run lighthouse   (requiere un build previo: npm run build:preview)
//
// Meta del brief: 90 o más en las cuatro categorías. En vista previa se omite la
// auditoría «is-crawlable», porque la vista previa lleva noindex a propósito.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const LIGHTHOUSE = "lighthouse@13.6.0";
const URL_LOCAL = "http://localhost:4174/";
const META = 0.9;
const salida = path.join(process.cwd(), "generated", "lighthouse");
mkdirSync(salida, { recursive: true });

const servidor = spawn(process.execPath, ["scripts/servir.mjs", "4174"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 800));

try {
  const npx = process.platform === "win32" ? "npx.cmd" : "npx";
  const r = spawnSync(
    npx,
    [
      "-y",
      LIGHTHOUSE,
      URL_LOCAL,
      "--only-categories=performance,accessibility,best-practices,seo",
      "--skip-audits=is-crawlable",
      "--output=json",
      "--output=html",
      `--output-path=${path.join(salida, "informe")}`,
      "--chrome-flags=--headless=new --no-sandbox",
      "--quiet",
    ],
    { stdio: "inherit", shell: process.platform === "win32", env: { ...process.env, CHROME_PATH: chromium.executablePath() } },
  );
  if (r.status !== 0) throw new Error("Lighthouse no terminó correctamente");

  const informe = JSON.parse(readFileSync(path.join(salida, "informe.report.json"), "utf8"));
  let ok = true;
  console.log("\nLighthouse móvil:");
  for (const c of Object.values(informe.categories)) {
    const puntos = Math.round(c.score * 100);
    const paso = c.score >= META;
    ok &&= paso;
    console.log(`  ${paso ? "OK   " : "FALLA"} ${c.title.padEnd(16)} ${puntos}`);
  }
  const m = informe.audits;
  console.log(
    `\n  LCP ${m["largest-contentful-paint"].displayValue} · TBT ${m["total-blocking-time"].displayValue} · CLS ${m["cumulative-layout-shift"].displayValue} · JS ${m["total-byte-weight"].displayValue} en total`,
  );
  console.log(`  Informe: ${path.relative(process.cwd(), path.join(salida, "informe.report.html"))}\n`);
  process.exitCode = ok ? 0 : 1;
} finally {
  servidor.kill();
}
