# marcopoloaguirre

Landing biográfica e informativa de Marco Polo Aguirre Chávez, publicada en
**https://www.marcopoloaguirre.com**.

Es una página estática (Next.js con `output: "export"`) servida por Vercel:
sin backend, base de datos, analítica ni cookies. Sin llamados al voto,
promesas, encuestas ni formularios.

| Para… | Lee |
|---|---|
| Publicar, revertir o despublicar | [`docs/publicacion.md`](docs/publicacion.md) |
| Capturar o actualizar información | [`docs/plantilla-captura.md`](docs/plantilla-captura.md) |
| Ver qué se decidió y por qué | [`docs/plan.md`](docs/plan.md) |
| El diseño aprobado (prevalece sobre todo) | [`docs/prompt-landing.md`](docs/prompt-landing.md) |

## Empezar

Requiere **Node 22.18 o superior** (`build` y los scripts de contenido usan la
ejecución nativa de TypeScript). Funciona en Windows, macOS y Linux.

```bash
npm ci
```
```bash
npm run dev
```

Abre http://localhost:3000. Mientras `npm run dev` corre, los cambios en
`content/` (textos o fotos) se ven con solo recargar el navegador.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local con el contenido real, en vista previa |
| `npm run dev:demo` | Servidor local con **datos de prueba inventados** (`content-demo/`) |
| `npm run build` | Build de producción. Falla si queda algún `PENDIENTE`, un dato sin verificar o falta la aprobación |
| `npm run build:preview` | Build de vista previa: acepta pendientes y lleva `noindex` |
| `npm run build:demo` | Build de vista previa con los datos de prueba |
| `npm run content:check` | Valida `content/` sin construir (en modo producción) |
| `npm run content:hash` | Huella del contenido para registrar la aprobación legal |
| `npm run diagnostico` | Explica por qué una foto no se ve |
| `npm test` | Pruebas del contenido, las imágenes y la CSP (Vitest) |
| `npm run test:e2e` | Pruebas de navegador (Playwright) |
| `npm run lighthouse` | Lighthouse móvil sobre la vista previa del contenido real (meta: 90+) |
| `npm run capturas` | Capturas de entrega a 390, 768 y 1440 px en `docs/capturas/` |
| `npm run typecheck` | TypeScript estricto |

La primera vez que corras las pruebas de navegador, instala su navegador:

```bash
npx playwright install chromium
```

## Estructura

```
content/              Contenido real: un JSON por sección + fotos/
content-demo/         Datos inventados para trabajar el diseño (nunca van a producción)
src/content/          Esquemas Zod, carga, reglas de producción, hash, imágenes
src/components/       Una sección por componente; no contienen datos
src/app/              Página, 404, metadatos, Open Graph, íconos, robots, sitemap
public/visor.js       Mejora progresiva del visor de la galería (~1 KB)
scripts/              dev, optimizador de fotos, CSP, servidor local, Lighthouse, diagnóstico
tests/content/        Pruebas del esquema y del candado de producción
tests/build/          Pruebas de la CSP y del optimizador de imágenes
tests/e2e/            Pruebas de navegador
vercel.json           Cabeceras de seguridad y caché
docs/                 Plan, guías, plantilla, maquetas, capturas
```

## Cómo funciona

### Contenido y aprobación legal

- **Dónde va:** todo el texto vive en `content/*.json` y lo validan los esquemas
  de `src/content/schema.ts`. Un dato no confirmado se escribe `PENDIENTE`.
- **Verificación:** cada cargo, acción y red social lleva `verificado` y sus
  `fuentes`. En vista previa, lo no verificado aparece con la etiqueta
  «Por verificar».
- **Candado de producción:** el build de producción falla si queda un
  `PENDIENTE`, un `verificado: false` o si la aprobación (`legal.aprobacion`) no
  corresponde al contenido actual. La aprobación guarda una huella (`contenidoHash`)
  de todos los textos y fotos: cualquier cambio obliga a aprobar de nuevo.
  Ver [`docs/publicacion.md`](docs/publicacion.md#cambiar-contenido-y-publicarlo).
- **Restricciones de campos:** `sitio.url` solo acepta la dirección raíz de la
  landing (nunca una red social). Las fuentes aceptan `http` porque varios
  sitios oficiales no tienen `https`.

| Entorno | Modo |
|---|---|
| Vercel, producción | Estricto, siempre (aunque se configure otra cosa) |
| Vercel, vista previa · `npm run dev` | Vista previa |
| Cualquier otro caso | Estricto |

### Fotos

- **Dónde van:** las originales van en `content/fotos/`, idealmente de 2000 px
  o más. En el JSON se escribe solo el nombre del archivo, en minúsculas.
- **Qué hace `scripts/optimize-images.mjs`:** genera variantes AVIF y WebP
  recortadas a su caja: 4:5 la portada, 1:1 la galería y sin recorte para el
  visor. Nunca agranda el original y **borra los
  metadatos EXIF**, que en fotos de celular incluyen la ubicación GPS.
- **Caché:** los nombres generados llevan un hash, así que se cachean para siempre.

### Diseño de las secciones

Diseño «Destacado» (elegido el 7-dic-2026), con fondos que alternan guinda y
blanco para distinguir cada sección:

| Sección | Fondo | Composición |
|---|---|---|
| Biografía | guinda | La primera oración en grande; el resto y la formación debajo |
| Trayectoria | blanco | Línea de tiempo, de la más antigua a la actual (punto relleno) |
| Acciones | guinda | La más reciente en grande; las demás en una lista al lado |
| Galería | blanco | Flujo continuo de fotos a todo el ancho, cada una con su pie |

### Galería y animaciones

- **Composición:** las fotos (en el orden de `galeria.json`, con su `fecha` y
  `pie`) fluyen de forma continua y lenta en una tira a todo el ancho de la
  pantalla, sin botones. `public/carrusel.js` las mueve en bucle; se frena con
  suavidad con el ratón encima, con foco de teclado, con el visor abierto o
  fuera de pantalla, y quien la desliza con el dedo toma el control (vuelve a
  fluir 3 s después). Con «reducir movimiento» o sin JavaScript queda una tira
  quieta que se desliza a mano.
- **Visor:** al tocar una foto se abre un visor a pantalla completa con el
  *popover* nativo del navegador, que funciona sin JavaScript. `public/visor.js`
  añade Anterior/Siguiente, las flechas ← →, el foco en «Cerrar» y el bloqueo
  del scroll del fondo.
- **Animaciones (solo CSS, con la guía de Emil Kowalski):**
  - al cargar, el nombre, los apellidos y el cargo suben y aparecen escalonados
    (600 ms); la foto de portada se asienta de 104 % a 100 % sin partir de
    transparente, para no retrasar la carga;
  - al hacer scroll, los títulos, las filas de trayectoria y acciones, la
    biografía y la galería aparecen al entrar en pantalla (donde el navegador
    lo soporta; en el resto simplemente se ven);
  - zoom de 1.03 al pasar el ratón por una foto y fundido de 250 ms del visor;
  - la 404 entra escalonada igual que la portada.

  Con «reducir movimiento» solo quedan fundidos, y al imprimir no hay animación.

### Seguridad y SEO

- **CSP por página:** `scripts/csp.mjs` escribe en cada página una
  Content-Security-Policy con el hash de cada script en línea de Next, sin
  `'unsafe-inline'`.
- **Cabeceras:** `vercel.json` añade HSTS, `frame-ancestors`, `nosniff`,
  `Referrer-Policy`, `Permissions-Policy` y COOP/CORP.
- **Metadatos:** Open Graph con imagen de 1200×630, ícono, `robots.txt`,
  `sitemap.xml`, datos estructurados `Person` y una 404 en español.
- **Vista previa:** `noindex`, sin URL canónica y `robots.txt` lo bloquea todo.

### Calidad

- **CI:** en cada push, GitHub Actions corre el typecheck, las pruebas, el build
  de vista previa, las pruebas de navegador y Lighthouse.
- **Pruebas de navegador:** se hacen sobre `out/`, servido por
  `scripts/servir.mjs` con las mismas cabeceras y compresión que Vercel.
  Comprueban:
  - sin desborde de 320 a 1440 px;
  - WCAG 2.2 AA con axe (también con el visor abierto y en la 404);
  - foco visible sobre blanco, guinda y azul;
  - áreas táctiles de 44 px;
  - cabeceras, CSP y consola sin errores;
  - el visor con y sin JavaScript;
  - «reducir movimiento» e impresión.
- **Lighthouse móvil (1-dic-2026):** 99–100 en rendimiento y 100 en
  accesibilidad, buenas prácticas y SEO.

## Problemas frecuentes

| Síntoma | Qué hacer |
|---|---|
| Una foto no se ve en local | `npm run diagnostico` |
| Error 500 «Foto sin procesar» en local | Detén `npm run dev` (Ctrl+C) y vuelve a ejecutarlo |
| El build de Vercel falla por `contenidoHash` | `git pull` y vuelve a aprobar (ver [publicación](docs/publicacion.md#problemas-conocidos-y-su-causa)) |
| Aparece `AGENTS.md` como cambio | Lo genera `next dev`; se versiona tal cual |

## Herramientas de diseño

El repositorio incluye skills de Claude Code (Impeccable para diseño y
auditoría, y una selección de las de Emil Kowalski para animación), con los
hooks del detector de Impeccable activos. Origen, versiones y cómo quitarlos:
[`docs/skills-terceros.md`](docs/skills-terceros.md).
