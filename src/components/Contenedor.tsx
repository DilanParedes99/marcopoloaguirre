import type { ReactNode } from "react";

/** Ancho máximo de 1120 px con márgenes laterales que nunca bajan de 24 px. */
export function Contenedor({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1120px] px-6 md:px-8 lg:px-10 xl:px-0 ${className}`}>{children}</div>;
}
