import type { ReactNode } from "react";
import { Contenedor } from "./Contenedor.tsx";

type Props = {
  id: string;
  titulo: string;
  superficie: "guinda" | "blanco";
  /** Dibuja la línea divisoria cuando la sección sigue a otra del mismo color. */
  divisoria?: boolean;
  children: ReactNode;
  /** Biografía usa 1/3 título y 2/3 texto en escritorio. */
  lateral?: boolean;
};

export function Seccion({ id, titulo, superficie, divisoria = false, lateral = false, children }: Props) {
  const tituloId = `t-${id}`;
  const h2 = (
    <h2 id={tituloId} className={`text-[28px] leading-none font-black uppercase lg:text-[40px] ${superficie === "blanco" ? "text-guinda" : ""}`}>
      {titulo}
    </h2>
  );
  return (
    <section id={id} aria-labelledby={tituloId} className={`sup-${superficie}`}>
      <Contenedor>
        <div className={`py-12 md:py-16 lg:py-20 ${divisoria ? "border-t border-white" : ""}`}>
          {lateral ? (
            <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
              {h2}
              <div className="lg:col-span-2">{children}</div>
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
