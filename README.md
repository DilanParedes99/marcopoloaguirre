# marcopoloaguirre

Landing biográfica e informativa de Marco Polo Aguirre Chávez. Es una página
estática (Next.js con `output: "export"`), sin backend, sin analítica y sin cookies.

> README provisional (entregable 1). La guía completa de publicación y
> reversión llega en el entregable 5. Ver `docs/plan.md`.

## Requisitos

Node 22.18 o superior para `build`, `content:check` y `content:hash` (usan la ejecución
nativa de TypeScript). `npm run dev` funciona desde Node 20. Los comandos funcionan en
Windows, macOS y Linux.

```bash
npm ci
```

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local con el contenido real (`content/`) en vista previa |
| `npm run dev:demo` | Servidor local con **datos de prueba inventados** (`content-demo/`) |
| `npm run build` | Build estricto: falla si queda algún `PENDIENTE` o falta la aprobación |
| `npm run build:preview` | Build de vista previa: acepta pendientes, `noindex` |
| `npm run build:demo` | Build de vista previa con datos de prueba |
| `npm run content:check` | Valida `content/` sin construir |
| `npm run content:hash` | Huella del contenido para registrar la aprobación legal |
| `npm test` | Pruebas de validación de contenido |
| `npm run test:e2e` | Pruebas de navegador (Playwright) sobre el build con datos de prueba |
| `npm run lighthouse` | Lighthouse móvil sobre la vista previa del contenido real (meta: 90+) |
| `npm run capturas` | Capturas de entrega a 390, 768 y 1440 px en `docs/capturas/` |
| `npm run diagnostico` | Revisa por qué una foto no se ve |
| `npm run typecheck` | TypeScript estricto |

## Contenido

Todo el texto vive en `content/*.json` y las fotos en `content/fotos/`. Los
componentes no contienen datos. El equipo captura la información con
`docs/plantilla-captura.md`.

- Un dato no confirmado se escribe `PENDIENTE`.
- Los esquemas (Zod) están en `src/content/schema.ts` y las reglas de producción
  en `src/content/rules.ts`.
- Cualquier cambio de texto o foto invalida la aprobación legal hasta registrarla
  de nuevo (ver la sección 8 de la plantilla).

## Datos de prueba

`content-demo/` contiene datos **inventados** (fuentes en `example.com` y fotos
grises generadas) para trabajar el diseño sin esperar la información real. Se
activan con `CONTENT_SOURCE=demo`. La página muestra un aviso de datos de prueba,
lleva `noindex` y **nunca** puede construirse en modo producción; si alguien lo
intenta, el build falla. Para revisar el diseño en Vercel, define
`CONTENT_SOURCE=demo` solo en el entorno *Preview*.

## Fotos

Las originales van en `content/fotos/` (JPG o PNG, idealmente 2000 px o más de lado
mayor). `scripts/optimize-images.mjs` corre antes de `dev` y `build` y genera en
`public/fotos/` las variantes AVIF y WebP recortadas a su caja (4:5 la portada, 1:1
la galería), sin agrandar el original y **sin metadatos EXIF** (las fotos de celular
pueden traer la ubicación GPS). Los nombres llevan un hash: si cambias una foto,
cambia la URL.

## Galería

La primera foto de `content/galeria.json` va **destacada** (3:2) con su fecha y pie al
lado; el resto, en cuadrícula. Cada foto puede llevar `pie` (qué ocurre y dónde) y
`fecha`, ambos opcionales, y la galería una `descripcion` de introducción.

Al tocar una foto se abre un visor a pantalla completa con la imagen sin recortar
(hasta 2400 px). Usa la API nativa de *popover*: abre, cierra y responde a Esc sin
JavaScript. `public/visor.js` (mejora progresiva, ~1 KB) añade Anterior/Siguiente
sin apilar visores, flechas ← →, foco en «Cerrar» y bloqueo del scroll del fondo.

Animaciones (CSS, curvas de la guía de Emil Kowalski): zoom de 1.03 al pasar el ratón
(solo con puntero), aparición suave al hacer scroll donde el navegador lo soporta, y
fundido de 250 ms del visor. Con «reducir movimiento» solo quedan fundidos.

## Seguridad y SEO

- `scripts/csp.mjs` corre después de `next build` y escribe en cada página una
  Content-Security-Policy con el hash de cada script en línea de Next (sin
  `'unsafe-inline'`). `npm run dev` no la aplica; pruébala con un build.
- `vercel.json` añade las cabeceras que no caben en `<meta>`: `frame-ancestors`,
  HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy` y COOP/CORP.
- Metadatos, Open Graph (imagen 1200×630 generada con la marca), ícono, `robots.txt`,
  `sitemap.xml` y datos estructurados `Person`. En vista previa: `noindex`,
  `robots.txt` bloquea todo, sin URL canónica ni sitemap.

## Modo de validación

| Entorno | Modo |
|---|---|
| Vercel, producción (`VERCEL_ENV=production`) | Estricto, siempre |
| Vercel, preview | Vista previa |
| `npm run dev` / `dev:demo` | Vista previa |
| `CONTENT_MODE=preview` o `production` | El indicado (salvo producción en Vercel) |
| Cualquier otro caso | Estricto |

## Pruebas de navegador

`npm run test:e2e` construye con los datos de prueba y sirve `out/` con
`scripts/servir.mjs`, que aplica las mismas cabeceras y compresión que Vercel.
Comprueba: sin desborde de 320 a 1440 px, WCAG 2.2 AA con axe (también con el
visor abierto), foco visible sobre blanco, guinda y azul, áreas táctiles de 44 px,
cabeceras de seguridad, CSP sin `'unsafe-inline'`, sin errores de consola, el visor
(con y sin JavaScript) y «reducir movimiento».

La primera vez en tu equipo instala el navegador de pruebas:

```bash
npx playwright install chromium
```

## Documentación

- `docs/prompt-landing.md`: diseño aprobado (prevalece sobre todo lo demás)
- `docs/plan.md`: plan, decisiones, riesgos
- `docs/diseno/`: maquetas de referencia
- `docs/skills-terceros.md`: skills de Claude Code instaladas y cómo revertirlas
