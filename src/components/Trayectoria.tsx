import type { Contenido } from "../content/schema.ts";
import { Bloque, periodo, Titulo } from "./Bloque.tsx";
import { PorVerificar } from "./PorVerificar.tsx";

/**
 * Línea de tiempo: de la más antigua a la más reciente (izquierda a derecha en
 * escritorio, de arriba abajo en móvil). El cargo actual lleva el punto relleno.
 */
export function Trayectoria({ items, revision }: { items: Contenido["trayectoria"]["items"]; revision: boolean }) {
  const cronologico = [...items].reverse();
  return (
    <Bloque id="trayectoria" superficie="blanco">
      <Titulo id="trayectoria" superficie="blanco">
        Trayectoria
      </Titulo>
      <ol className="mt-12 grid gap-10 lg:mt-16 lg:auto-cols-fr lg:grid-flow-col lg:gap-6">
        {cronologico.map((t, i) => (
          <li key={i} className="revelar relative border-l-2 border-guinda pl-7 lg:border-t-2 lg:border-l-0 lg:pt-8 lg:pl-0">
            <span
              aria-hidden="true"
              className={`absolute top-1 -left-[9px] size-4 rounded-full border-2 border-guinda lg:-top-[9px] lg:left-0 ${t.fin === "actual" ? "bg-guinda" : "bg-white"}`}
            />
            <p className="text-2xl leading-none font-black text-guinda tabular-nums lg:text-[28px]">
              {periodo(t)}
              <PorVerificar visible={revision && !t.verificado} />
            </p>
            <p className="mt-3 text-base leading-snug font-bold">{t.cargo}</p>
            <p className="mt-1 text-base">{t.partido}</p>
            {t.nota && <p className="mt-2 text-sm leading-relaxed">{t.nota}</p>}
          </li>
        ))}
      </ol>
    </Bloque>
  );
}
