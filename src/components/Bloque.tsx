import type { ReactNode } from "react";
import type { Contenido } from "../content/schema.ts";
import { Contenedor } from "./Contenedor.tsx";

/*
 * Estructura común de las secciones (diseño «Destacado», elegido el 7-dic-2026).
 * Fondos en alternancia: guinda, blanco, guinda, blanco.
 * Escala tipográfica:
 *   título de sección  900, mayúsculas, 32/48 px
 *   introducción       600, 24–38 px
 *   título de elemento 700, 18–40 px
 *   texto              400, 16–18 px
 *   dato               700, 14 px, cifras tabulares
 */

export type Superficie = "guinda" | "blanco" | "azul";

export function Bloque({ id, superficie, children, className = "" }: { id: string; superficie: Superficie; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`t-${id}`} className={`sup-${superficie} ${className}`}>
      <Contenedor className="py-16 md:py-20 lg:py-28">{children}</Contenedor>
    </section>
  );
}

export function Titulo({ id, children, superficie }: { id: string; children: ReactNode; superficie: Superficie }) {
  return (
    <h2
      id={`t-${id}`}
      className={`revelar text-[32px] leading-none font-black uppercase lg:text-[48px] ${superficie === "blanco" ? "text-guinda" : ""}`}
    >
      {children}
    </h2>
  );
}

/** "2024–hoy" a partir de inicio/fin. */
export const periodo = (t: Contenido["trayectoria"]["items"][number]) => `${t.inicio}–${t.fin === "actual" ? "hoy" : t.fin}`;
