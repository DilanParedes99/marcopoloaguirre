import type { ReactNode } from "react";
import type { Contenido } from "../../content/schema.ts";
import { Contenedor } from "../Contenedor.tsx";
import type { Superficie } from "../Seccion.tsx";

/*
 * Piezas compartidas por las opciones de diseño (TEMPORAL, 5-dic-2026).
 * Escala tipográfica común:
 *   título de sección  900, mayúsculas, 32/48 px
 *   introducción       400, 20–28 px
 *   título de elemento 700, 20–24 px
 *   texto              400, 16 px
 *   dato               700, 14 px, cifras tabulares
 */

export const TITULO_SECCION = "text-[32px] leading-none font-black uppercase lg:text-[48px]";

export function Bloque({ id, superficie, children, className = "" }: { id: string; superficie: Superficie; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`t-${id}`} className={`sup-${superficie}`}>
      <Contenedor className={`py-16 md:py-20 lg:py-28 ${className}`}>{children}</Contenedor>
    </section>
  );
}

/** `lateral`: título en columna estrecha (1/3); más pequeño para que «TRAYECTORIA» quepa desde 1024 px. */
export function Titulo({ id, children, superficie, lateral = false }: { id: string; children: ReactNode; superficie: Superficie; lateral?: boolean }) {
  const tamano = lateral ? "text-[32px] leading-none font-black uppercase xl:text-[40px]" : TITULO_SECCION;
  return (
    <h2 id={`t-${id}`} className={`revelar ${tamano} ${superficie === "blanco" ? "text-guinda" : ""}`}>
      {children}
    </h2>
  );
}

/** "2024–hoy" a partir de inicio/fin. */
export const periodo = (t: Contenido["trayectoria"]["items"][number]) => `${t.inicio}–${t.fin === "actual" ? "hoy" : t.fin}`;

export function Formacion({ formacion, columnas = 2 }: { formacion: NonNullable<Contenido["biografia"]["formacion"]>; columnas?: 1 | 2 }) {
  return (
    <ul className={`grid gap-6 ${columnas === 2 ? "md:grid-cols-2 md:gap-8" : ""}`}>
      {formacion.map((f) => (
        <li key={f.grado} className="revelar">
          <p className="text-sm font-bold tabular-nums">{f.periodo}</p>
          <p className="mt-1 text-lg leading-snug font-bold">{f.grado}</p>
          <p className="mt-1 text-base">{f.institucion}</p>
        </li>
      ))}
    </ul>
  );
}
