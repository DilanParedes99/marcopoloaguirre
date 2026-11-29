# Plan de implementación (pendiente de aprobación)

Base: `docs/prompt-landing.md`. Si una skill o maqueta contradice ese documento,
prevalece el documento.

## Decisiones confirmadas (29-nov-2026)

| # | Decisión |
|---|---|
| 1 | Next.js con App Router y `output: "export"` |
| 2 | Modo *preview* con pendientes, protegido con Cloudflare Access |
| 3 | Redes en móvil: título arriba, botones lado a lado (como la maqueta) |
| 4 | Hooks de Impeccable activos (en `.claude/settings.json`, versionado) |
| 5 | Aprobación legal: la da el responsable del proyecto. **Fuente de pago: sin definir** |

## Stack y versiones

Se fijan versiones exactas con al menos 14 días de publicadas:
Next 16.4.x, React 19, Tailwind 4, Zod 4, Vitest, Playwright (ya instalado en el
entorno), `@axe-core/playwright`, `sharp` y `wrangler`. Node 22.

| Necesidad | Solución con Next export | Costo aceptado |
|---|---|---|
| Mínimo JS | Todo en Server Components, cero `"use client"` | Next sigue enviando su runtime (~90 KB gz) y scripts en línea con los datos de React (*payload RSC*) |
| CSP estricta | Script *postbuild* que calcula sha256 de cada `<script>` en línea de `out/*.html` y escribe `_headers` | El script debe correr en cada build |
| Imágenes | `images.unoptimized: true` + script *prebuild* con `sharp` que genera AVIF/WebP en 3 anchos y un manifiesto tipado; componente `<picture>` propio | Pipeline propio que mantener |
| Fuente | `next/font/local` con los woff2 de `@fontsource/montserrat` (400/600/700/900, latin) | Ninguno; build reproducible sin red |

## Estructura

```
content/            datos editables (JSON), uno por sección
  perfil.json  biografia.json  trayectoria.json  acciones.json
  galeria.json redes.json      legal.json
src/content/        esquemas Zod + carga + reglas del modo producción
src/components/     una sección por componente, sin datos en el código
src/app/            layout, page, metadatos SEO/OG
scripts/            optimize-images, csp-headers, check-content
public/_headers     generado
tests/              unitarias (Zod) y e2e (Playwright)
docs/plantilla-captura.md   formulario para el equipo
```

## Modelo de contenido (Zod)

- `Pendiente`: el literal `"PENDIENTE"`. Se acepta en cualquier campo de texto
  o URL en modo *preview*.
- `trayectoria[]`: `inicio` (año), `fin` (año | "actual"), `cargo`, `partido`.
- `acciones[]`: `fecha` (ISO), `titulo`, `descripcion`,
  `rol` ∈ {autor, coautor, voto, otro}, `rolDetalle` (obligatorio si `otro`),
  `fuente: { nombre, url }` (solo https).
- `fotos[]`: `archivo`, `alt` (no vacío, distinto del nombre de archivo),
  `credito`, `autorizacion: { otorgadaPor, fecha, referencia }`.
- `legal`: `responsable`, `fuentePago`, `avisoLegal`,
  `aprobacion: { aprobadoPor, fecha, referencia }`.
- `ultimaActualizacion`: no se captura; se toma de la fecha del commit del
  contenido al hacer el build.

**Modo producción** (`CONTENT_MODE=production`): el build falla si queda algún
`PENDIENTE`, si falta una fuente o autorización, o si `legal.aprobacion` está
incompleta o es posterior a la última modificación del contenido. Se exige
reaprobar cuando el contenido cambia.

**Modo preview**: permite pendientes, los muestra resaltados, añade
`noindex` (meta + `X-Robots-Tag`) y se publica solo detrás de Access.

## Diseño

1. `/impeccable init` → `PRODUCT.md` con **modo Read** (informativo). Impeccable
   clasifica las landings como "Persuade" por defecto; eso contradice el brief.
2. Secciones y colores exactamente como el brief, sin alturas forzadas.
3. Nombre: `clamp(3.5rem, 17.4vw, 8rem)` (medido: 68 px a 390, 56 px a 320, sin
   desbordar; tope 128 px).
4. Separación entre las 4 secciones guinda: línea blanca de 1 px al ancho del
   contenedor y composición distinta por sección.
5. Fotos con `aspect-ratio` fijo (portada 4:5, galería 1:1) para evitar CLS.
6. Fuente de una acción: enlace con nombre de la fuente, área de 44 px,
   `rel="noopener"`, aviso de que abre otro sitio.
7. Foco: anillo de 3 px, azul sobre blanco y blanco sobre guinda y azul.
8. Texto legal del footer a 14 px como mínimo.
9. Movimiento: solo transiciones CSS de 150–200 ms en hover y foco; nada con
   `prefers-reduced-motion: reduce`. Sin animaciones de scroll.

### Breakpoints

| | Móvil <768 | Tableta 768–1023 | Escritorio ≥1024 |
|---|---|---|---|
| Menú | Biografía, Acciones, Redes | 5 enlaces | 5 enlaces |
| Portada | 1 col, foto debajo | **1 col**, foto debajo (a 128 px el nombre mide 522 px) | 2 col |
| Biografía | apilada | apilada | 1/3 + 2/3 |
| Trayectoria / Acciones | 1 col | 2 col | 3 col |
| Galería | 2 col | 3 col | 4 col |
| Redes | título arriba, botones lado a lado | una fila | una fila |
| Footer | 1 col | 2 col | 2 col |

## Calidad y pruebas

- Vitest: esquemas válidos e inválidos, regla de pendientes, regla de
  aprobación, URLs no https.
- Playwright: sin desborde horizontal a 320, 390, 768 y 1440; axe-core sin
  violaciones AA; áreas táctiles ≥44 px; foco visible; capturas a 390, 768
  y 1440.
- Lighthouse móvil ≥90 en las 4 categorías.
- Detector de Impeccable (hook) y revisión final con `impeccable-finish-reviewer`.

## Publicación (nada se despliega sin autorización)

- Dos Workers con Static Assets: `mpa-preview` (detrás de Cloudflare Access) y
  `mpa-prod`.
- `_headers`: CSP con hashes, HSTS, `X-Content-Type-Options`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`
  restrictiva, `frame-ancestors 'none'`.
- README con cómo revertir (`wrangler rollback`) y cómo despublicar (quitar la
  ruta o el dominio, o `wrangler delete`).

## Supuestos sin validar

- Hay una cuenta de Cloudflare con Access disponible y alguien con permisos para
  configurarlo. Yo no tengo acceso a Cloudflare desde aquí.
- Dominio: sin definir. No debe compartir dominio ni subdominio con la quiniela.
- El equipo entregará fotos con autorización por escrito.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Fuente de pago sin definir: bloquea producción | Queda `PENDIENTE`; el build de producción falla hasta resolverlo |
| Contexto electoral (diputado en funciones, art. 134) | Revisión jurídica antes de producción; registro de aprobación con fecha |
| CSP con hashes se rompe si cambia el build | El script los recalcula siempre; test e2e que falla si la consola reporta violaciones CSP |
| Hooks ejecutan un binario de terceros en cada edición | Versión fija (motor 0.1.27) con checksum; se apagan con `/impeccable hooks off` |

## Entregables, en orden

1. Proyecto base, esquemas, contenido con `PENDIENTE`, gate de producción y tests unitarios.
2. Secciones y estilos (móvil → tableta → escritorio).
3. Imágenes, SEO/OG, `_headers` con CSP.
4. Tests e2e, capturas y Lighthouse.
5. README, plantilla de captura y guía de publicación y reversión.
