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
| `npm run dev` | Servidor local con **datos de prueba inventados** (`content-demo/`) |
| `npm run dev:real` | Servidor local con el contenido real (`content/`, con sus `PENDIENTE`) |
| `npm run build` | Build estricto: falla si queda algún `PENDIENTE` o falta la aprobación |
| `npm run build:preview` | Build de vista previa: acepta pendientes, `noindex` |
| `npm run build:demo` | Build de vista previa con datos de prueba |
| `npm run content:check` | Valida `content/` sin construir |
| `npm run content:hash` | Huella del contenido para registrar la aprobación legal |
| `npm test` | Pruebas de validación de contenido |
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

## Modo de validación

| Entorno | Modo |
|---|---|
| Vercel, producción (`VERCEL_ENV=production`) | Estricto, siempre |
| Vercel, preview | Vista previa |
| `npm run dev` / `dev:real` | Vista previa |
| `CONTENT_MODE=preview` o `production` | El indicado (salvo producción en Vercel) |
| Cualquier otro caso | Estricto |

## Documentación

- `docs/prompt-landing.md`: diseño aprobado (prevalece sobre todo lo demás)
- `docs/plan.md`: plan, decisiones, riesgos
- `docs/diseno/`: maquetas de referencia
- `docs/skills-terceros.md`: skills de Claude Code instaladas y cómo revertirlas
