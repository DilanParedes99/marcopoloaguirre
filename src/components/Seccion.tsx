import type { ReactNode } from "react";
import { Contenedor } from "./Contenedor.tsx";

export type Superficie = "guinda" | "blanco" | "azul";

type Props = {
  id: string;
  titulo: string;
  superficie: Superficie;
  /**
   * "normal": título y contenido sobre la misma superficie.
   * "banda": el título va en una franja guinda a todo el ancho y el contenido
   * debajo, sobre la superficie indicada (como el inicio de un capítulo).
   */
  encabezado?: "normal" | "banda";
  /** Línea divisoria cuando la sección sigue a otra del mismo color. */
  divisoria?: boolean;
  children: ReactNode;
  /** Biografía usa 1/3 título y 2/3 texto en escritorio. */
  lateral?: boolean;
};

const COLOR_TITULO: Record<Superficie, string> = { blanco: "text-guinda", guinda: "", azul: "" };

export function Seccion({ id, titulo, superficie, encabezado = "normal", divisoria = false, lateral = false, children }: Props) {
  const tituloId = `t-${id}`;
  const claseTitulo = "text-[28px] leading-none font-black uppercase lg:text-[40px]";

  if (encabezado === "banda") {
    return (
      <section id={id} aria-labelledby={tituloId}>
        <div className="sup-guinda">
          <Contenedor className="py-8 md:py-10">
            <h2 id={tituloId} className={`revelar ${claseTitulo}`}>
              {titulo}
            </h2>
          </Contenedor>
        </div>
        <div className={`sup-${superficie}`}>
          <Contenedor className="py-10 md:py-14 lg:py-16">{children}</Contenedor>
        </div>
      </section>
    );
  }

  const h2 = (
    <h2 id={tituloId} className={`revelar ${claseTitulo} ${COLOR_TITULO[superficie]}`}>
      {titulo}
    </h2>
  );
  return (
    <section id={id} aria-labelledby={tituloId} className={`sup-${superficie}`}>
      <Contenedor>
        {/* Las líneas toman el color del texto de la superficie: blanco sobre guinda/azul, azul sobre blanco. */}
        <div className={`py-12 md:py-16 lg:py-20 ${divisoria ? "border-t border-(--sup-texto)" : ""}`}>
          {lateral ? (
            <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
              {h2}
              <div className="revelar lg:col-span-2">{children}</div>
            </div>
          ) : (
            <>
              {h2}
              <div className="mt-8 lg:mt-10">{children}</div>
            </>
          )}
        </div>
      </Contenedor>
    </section>
  );
}
