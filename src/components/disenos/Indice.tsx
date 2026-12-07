import type { ReactNode } from "react";
import type { Contenido } from "../../content/schema.ts";
import { PENDIENTE } from "../../content/schema.ts";
import type { Superficie } from "../Seccion.tsx";
import { FuenteEnlace, participacion } from "../Acciones.tsx";
import { fechaLarga } from "../fechas.ts";
import { Galeria } from "../Galeria.tsx";
import { PorVerificar } from "../PorVerificar.tsx";
import { Bloque, Formacion, periodo, Titulo } from "./comun.tsx";

/*
 * OPCIÓN 2 · ÍNDICE (TEMPORAL)
 * Minimalismo suizo: en escritorio, el título de cada sección queda fijo en una
 * columna izquierda mientras el contenido avanza a la derecha. Siempre se sabe
 * en qué sección se está. Tipografía contenida, listas compactas.
 */

type P = { c: Contenido; revision: boolean };

function Indice({ id, superficie, titulo, children }: { id: string; superficie: Superficie; titulo: string; children: ReactNode }) {
  return (
    <Bloque id={id} superficie={superficie}>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          {/* sticky: el título acompaña la lectura en escritorio */}
          <div className="lg:sticky lg:top-10">
            <Titulo id={id} superficie={superficie} lateral>
              {titulo}
            </Titulo>
          </div>
        </div>
        <div className="lg:col-span-8">{children}</div>
      </div>
    </Bloque>
  );
}

export function Biografia({ c }: P) {
  return (
    <Indice id="biografia" superficie="guinda" titulo="Biografía">
      <p className="revelar max-w-[46ch] text-xl leading-[1.6] lg:text-[22px]">{c.biografia.texto}</p>
      {c.biografia.formacion && (
        <div className="mt-12">
          <h3 className="text-sm font-bold">Formación</h3>
          <div className="mt-4 border-t border-(--sup-texto) pt-6">
            <Formacion formacion={c.biografia.formacion} />
          </div>
        </div>
      )}
    </Indice>
  );
}

export function Trayectoria({ c, revision }: P) {
  return (
    <Indice id="trayectoria" superficie="blanco" titulo="Trayectoria">
      <ol className="border-b border-(--sup-texto)">
        {c.trayectoria.items.map((t, i) => (
          <li key={i} className="revelar grid gap-1 border-t border-(--sup-texto) py-5 md:grid-cols-[9rem_1fr] md:gap-6">
            <p className="text-base font-bold text-guinda tabular-nums">
              {periodo(t)}
              <PorVerificar visible={revision && !t.verificado} />
            </p>
            <div>
              <p className="text-base leading-snug font-bold">{t.cargo}</p>
              <p className="mt-1 text-base">{t.partido}</p>
              {t.nota && <p className="mt-1 text-sm leading-relaxed">{t.nota}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Indice>
  );
}

export function Acciones({ c, revision }: P) {
  return (
    <Indice id="acciones" superficie="guinda" titulo="Acciones">
      <ul className="border-b border-(--sup-texto)">
        {c.acciones.items.map((a, i) => (
          <li key={i} className="revelar border-t border-(--sup-texto) py-7">
            <p className="text-sm font-bold tabular-nums">
              {a.fecha === PENDIENTE ? a.fecha : <time dateTime={a.fecha}>{fechaLarga(a.fecha)}</time>}
              <PorVerificar visible={revision && !a.verificado} />
            </p>
            <h3 className="mt-2 text-xl leading-snug font-bold">{a.titulo}</h3>
            <p className="mt-2 max-w-[62ch] text-base leading-relaxed">{a.descripcion}</p>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm">
              <span>
                <span className="font-bold">Participación:</span> {participacion(a)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-bold">Fuente:</span>
              <FuenteEnlace fuente={a.fuente} />
            </p>
          </li>
        ))}
      </ul>
    </Indice>
  );
}

export function GaleriaSeccion({ c }: P) {
  return (
    <Indice id="galeria" superficie="blanco" titulo="Galería">
      <Galeria galeria={c.galeria} disposicion="columna" />
    </Indice>
  );
}
