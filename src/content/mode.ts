export type Modo = "preview" | "production";

type Env = Readonly<Record<string, string | undefined>>;

/**
 * Decide el modo de validación del contenido.
 *
 * - Un despliegue de producción en Vercel (VERCEL_ENV=production) SIEMPRE es
 *   estricto, aunque alguien configure CONTENT_MODE=preview por error.
 * - CONTENT_MODE explícito manda en cualquier otro caso.
 * - Las previews de Vercel y `next dev` son preview.
 * - Cualquier otra cosa (un build local, CI, un entorno desconocido) es
 *   producción: si falla, falla del lado seguro.
 */
export function resolverModo(env: Env): Modo {
  if (env.VERCEL_ENV === "production") return "production";
  const explicito = env.CONTENT_MODE;
  if (explicito === "preview" || explicito === "production") return explicito;
  if (explicito !== undefined && explicito !== "") {
    throw new Error(`CONTENT_MODE="${explicito}" no es válido; usa "preview" o "production".`);
  }
  if (env.VERCEL_ENV === "preview") return "preview";
  if (env.NODE_ENV === "development") return "preview";
  return "production";
}

export type Fuente = "real" | "demo";

/**
 * Qué contenido se carga: `content/` (real) o `content-demo/` (inventado, solo
 * para trabajar el diseño). La fuente demo nunca puede construirse en modo
 * producción; eso lo impide cargarContenido().
 */
export function resolverFuente(env: Env): Fuente {
  const f = env.CONTENT_SOURCE;
  if (f === undefined || f === "" || f === "real") return "real";
  if (f === "demo") return "demo";
  throw new Error(`CONTENT_SOURCE="${f}" no es válido; usa "real" o "demo".`);
}
