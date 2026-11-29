# marcopoloaguirre

Landing biográfica e informativa de Marco Polo Aguirre Chávez. Es una página
estática (Next.js con `output: "export"`), sin backend, sin analítica y sin cookies.

> README provisional (entregable 1). La guía completa de publicación y
> reversión llega en el entregable 5. Ver `docs/plan.md`.

## Requisitos

Node 22.18 o superior (los scripts de `scripts/` usan la ejecución nativa de TypeScript).

```bash
npm ci
```

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local (modo vista previa) |
| `npm run build` | Build estricto: falla si queda algún `PENDIENTE` o falta la aprobación |
| `npm run build:preview` | Build de vista previa: acepta pendientes, `noindex` |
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

## Modo de validación

| Entorno | Modo |
|---|---|
| Vercel, producción (`VERCEL_ENV=production`) | Estricto, siempre |
| Vercel, preview | Vista previa |
| `npm run dev` | Vista previa |
| `CONTENT_MODE=preview` o `production` | El indicado (salvo producción en Vercel) |
| Cualquier otro caso | Estricto |

## Documentación

- `docs/prompt-landing.md`: diseño aprobado (prevalece sobre todo lo demás)
- `docs/plan.md`: plan, decisiones, riesgos
- `docs/diseno/`: maquetas de referencia
- `docs/skills-terceros.md`: skills de Claude Code instaladas y cómo revertirlas
