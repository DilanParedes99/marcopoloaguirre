/**
 * Etiqueta que solo aparece en vista previa sobre los datos con
 * `verificado: false`, para que la revisión vea qué falta confirmar.
 * En producción esos datos ni siquiera construyen.
 */
export function PorVerificar({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <span className="ml-2 inline-block rounded-full bg-current px-2.5 py-1.5 align-middle text-[11px] leading-none font-bold tracking-wide uppercase">
      <span className="text-[var(--sup-fondo)]">Por verificar</span>
    </span>
  );
}
