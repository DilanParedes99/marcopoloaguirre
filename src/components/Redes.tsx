import type { Contenido } from "../content/schema.ts";
import { PENDIENTE } from "../content/schema.ts";
import { Contenedor } from "./Contenedor.tsx";
import { PorVerificar } from "./PorVerificar.tsx";

const boton =
  "flex min-h-12 flex-1 items-center justify-center rounded-lg border-2 border-azul px-4 text-sm font-semibold transition-colors duration-150 md:w-44 md:flex-none md:text-[15px]";

export function Redes({ redes, revision, divisoria = false }: { redes: Contenido["redes"]; revision: boolean; divisoria?: boolean }) {
  const lista = [
    { nombre: "Facebook", ...redes.facebook },
    { nombre: "Instagram", ...redes.instagram },
  ];
  return (
    <section id="redes" aria-labelledby="t-redes" className="sup-blanco">
      <Contenedor
        className={`flex flex-col gap-5 py-10 md:flex-row md:items-center md:justify-between md:py-12 ${divisoria ? "border-t border-(--sup-texto)" : ""}`}
      >
        <h2 id="t-redes" className="text-[22px] leading-none font-black text-guinda uppercase md:text-[28px] lg:text-[32px]">
          Redes sociales
        </h2>
        <ul className="flex gap-3 md:gap-4">
          {lista.map((r) => (
            <li key={r.nombre} className="flex flex-1 flex-col items-center gap-1 md:flex-none">
              {r.url === PENDIENTE ? (
                <span className={`${boton} opacity-60`}>{r.nombre} (pendiente)</span>
              ) : (
                <a href={r.url} rel="noopener noreferrer" className={`${boton} hover:bg-azul hover:text-white`}>
                  {r.nombre}
                  <span className="sr-only"> (sitio externo)</span>
                </a>
              )}
              <PorVerificar visible={revision && !r.verificado} />
            </li>
          ))}
        </ul>
      </Contenedor>
    </section>
  );
}
