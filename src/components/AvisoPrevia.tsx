import type { Fuente, Modo } from "../content/mode.ts";

/** Franja visible solo fuera de producción. */
export function AvisoPrevia({ modo, fuente, pendientes }: { modo: Modo; fuente: Fuente; pendientes: number }) {
  if (modo === "production") return null;
  const texto =
    fuente === "demo"
      ? "Datos de prueba inventados para revisar el diseño. No es información real."
      : `Vista previa: ${pendientes} dato(s) pendiente(s). No publicar.`;
  return (
    <p role="note" className="sup-azul px-6 py-2 text-center text-xs font-semibold md:text-sm">
      {texto}
    </p>
  );
}
