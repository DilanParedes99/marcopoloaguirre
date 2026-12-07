# Plan de implementación (pendiente de aprobación)

Base: `docs/prompt-landing.md`. Si una skill o maqueta contradice ese documento,
prevalece el documento.

## Decisiones confirmadas (29-nov-2026)

| # | Decisión |
|---|---|
| 1 | Next.js con App Router y `output: "export"` |
| 2 | Modo *preview* con pendientes, protegido con la protección de despliegues de Vercel |
| 3 | Redes en móvil: título arriba, botones lado a lado (como la maqueta) |
| 4 | Hooks de Impeccable activos (en `.claude/settings.json`, versionado) |
| 5 | Aprobación legal y fuente de pago: el responsable del proyecto (nombre por capturar en `content/legal.json`) |
| 7 | Diseño con **datos de prueba** (`content-demo/`) hasta que Marco Polo Aguirre apruebe el diseño; la captura real y los `PENDIENTE` quedan para las últimas fases |
| 6 | Hosting: **Vercel**, importado y operado manualmente por el responsable (sustituye a Cloudflare) |

## Stack y versiones

Se fijan versiones exactas con al menos 14 días de publicadas:
Next 16.4.6, React 19.3.1, TypeScript 6.0.3, Tailwind 4.3.5, Zod 4.6.7,
Vitest 5.1.0; después Playwright (ya instalado en el entorno),
`@axe-core/playwright` y `sharp`. Node 22.18 o superior (los scripts usan
la ejecución nativa de TypeScript).

| Necesidad | Solución con Next export | Costo aceptado |
|---|---|---|
| Mínimo JS | Todo en Server Components, cero `"use client"` | **Medido en el entregable 1: 175 KB gzip** de runtime de Next/React sin un solo componente de cliente. Se evaluará quitarlo en el build (la página no necesita JS) |
| CSP estricta | Script *postbuild* que calcula sha256 de cada `<script>` en línea de `out/*.html` y escribe las cabeceras en `vercel.json` | El script debe correr en cada build |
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
vercel.json         cabeceras de seguridad (generadas)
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
- "Última actualización" = `legal.aprobacion.fecha` (fecha en que se aprobó la
  versión publicada).

**Modo producción** (`CONTENT_MODE=production`): el build falla si queda algún
`PENDIENTE`, si falta una fuente o autorización, o si `legal.aprobacion` está
incompleta, con fecha futura, o si `aprobacion.contenidoHash` no coincide con la
huella actual del contenido y las fotos. Cualquier cambio obliga a reaprobar.

Selección de modo: `VERCEL_ENV=production` siempre es estricto (aunque se configure
`CONTENT_MODE=preview`); las previews de Vercel y `next dev` son preview; cualquier
otro caso es estricto.

**Modo preview**: permite pendientes, los muestra resaltados, añade
`noindex` (meta + `X-Robots-Tag`) y se publica solo con la protección de despliegues de Vercel.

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

## Publicación en Vercel (la opera el responsable)

- Import del repositorio en Vercel: preset Next.js, comando `npm run build`,
  Node 22.x. No hace falta ninguna variable de entorno: `VERCEL_ENV` decide el modo.
- Cada rama distinta de la de producción genera una preview. Activar la
  **protección de despliegues** (Vercel Authentication) para las previews.
- La rama de producción construye en modo estricto. Mientras haya pendientes,
  ese build **falla y no publica nada**: el gate es el candado.
- Mantener apagados Web Analytics y Speed Insights (el brief prohíbe analítica).
- Cabeceras en `vercel.json`: CSP con hashes, HSTS, `X-Content-Type-Options`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`
  restrictiva, `frame-ancestors 'none'`.
- Revertir: *Instant Rollback* al despliegue anterior. Despublicar: quitar el
  dominio del proyecto o eliminar los despliegues de producción.
- Verificar que el plan de Vercel elegido permite este uso (el plan Hobby es para
  uso personal no comercial).

## Supuestos sin validar

- El responsable importa y configura el proyecto en Vercel. Yo no tengo acceso
  a Vercel desde aquí.
- Dominio: sin definir. No debe compartir dominio ni subdominio con la quiniela.
- El equipo entregará fotos con autorización por escrito.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Datos legales sin capturar: bloquean producción | Quedan `PENDIENTE`; el build de producción falla hasta capturarlos |
| Contexto electoral (diputado en funciones, art. 134) | Revisión jurídica antes de producción; registro de aprobación con fecha |
| 175 KB de JS pueden bajar Lighthouse móvil de 90 | Medir en el entregable 4; quitar el runtime en el build si hace falta |
| CSP con hashes se rompe si cambia el build | El script los recalcula siempre; test e2e que falla si la consola reporta violaciones CSP |
| Hooks ejecutan un binario de terceros en cada edición | Versión fija (motor 0.1.27) con checksum; se apagan con `/impeccable hooks off` |

## Entregables, en orden

1. ~~Proyecto base, esquemas, contenido con `PENDIENTE`, gate de producción y tests unitarios.~~ Hecho (29-nov-2026), más CI y plantilla de captura.
2. Secciones y estilos (móvil → tableta → escritorio).
3. ~~Imágenes, SEO/OG y cabeceras con CSP.~~ Hecho (29-nov-2026). La CSP con hashes va en `<meta>` por página (los hashes cambian en cada build); `frame-ancestors` y el resto, en `vercel.json`.
4. ~~Tests e2e, capturas y Lighthouse.~~ Hecho (1-dic-2026). Lighthouse móvil
   99–100 / 100 / 100 / 100 (LCP 1.8 s) con compresión como en Vercel. Se mantiene
   el runtime de Next: con la meta cumplida, quitarlo por postproceso del HTML
   añadiría fragilidad ante actualizaciones de Next.
5. ~~README y guía de publicación y reversión.~~ Hecho (2-dic-2026): README
   completo, `docs/publicacion.md` (Vercel + Cloudflare, verificación, rollback,
   despublicación), plantilla de captura actualizada y 404 en español.

## Estado al 2-dic-2026

- Publicado en `https://www.marcopoloaguirre.com` (Vercel, proyecto
  `marcopoloaguirre`; DNS en Cloudflare, modo «DNS only»).
- El dominio era el del proyecto de la quiniela en Vercel; se movió al proyecto
  nuevo por decisión del responsable. Esto contradice la regla del brief «sin
  relación de dominio con la quiniela»; queda abierto confirmar si la regla se
  retira.
- Aprobación registrada con textos provisionales («MPA:», «SED:»), sin aviso
  legal en el pie y con fecha 2024-11-30. Corregirlos requiere volver a aprobar.
- Pendiente fuera del código: revisar y depurar los datos del proyecto de la
  quiniela antes de borrarlo, retirar sus URL en Search Console, y SPF/DMARC si
  el dominio no envía correo.

## Rediseño de secciones (5 al 7-dic-2026)

- **Fondos:** de las propuestas A (alternancia guinda/blanco), B (bandas de
  capítulo) y C (alternancia + galería azul), se eligió **A**.
- **Composición:** de Editorial, Índice y Destacado, se eligió **Destacado**:
  biografía como declaración, trayectoria como línea de tiempo, la acción más
  reciente destacada y la galería en tira deslizable.
- **Contenido:** la biografía muestra la formación académica (dato verificado del
  JSON del 28-nov). Cambia el contenido: producción requiere volver a aprobar.
- **Animaciones:** entrada al cargar en portada y 404, y aparición al hacer
  scroll; solo CSS, con «reducir movimiento» e impresión cubiertos.
- **Verificación:** Lighthouse móvil 100/100/100/100 (LCP 1.8 s), 34 pruebas de
  navegador, detector de Impeccable sin hallazgos.

## Galería en flujo continuo (7-dic-2026)

- Sin flechas ni botón de pausa, a petición del responsable: las fotos fluyen
  de forma continua a todo el ancho y se frenan con el ratón, el foco, el visor
  o al tocarlas; «reducir movimiento» las detiene.
- **Riesgo aceptado:** WCAG 2.2.2 pide un mecanismo para pausar el movimiento
  automático. Sin control visible, quien usa pantalla táctil solo puede
  detenerlo tocando la galería. Alternativa disponible si se quiere cumplir del
  todo: un enlace de texto discreto «Detener movimiento».
