import type { Contenido } from "../../content/schema.ts";
import { PENDIENTE } from "../../content/schema.ts";
import { FuenteEnlace, participacion } from "../Acciones.tsx";
import { fechaLarga } from "../fechas.ts";
import { Galeria } from "../Galeria.tsx";
import { PorVerificar } from "../PorVerificar.tsx";
import { Bloque, Formacion, periodo, Titulo } from "./comun.tsx";

/*
 * OPCIÓN 1 · EDITORIAL (TEMPORAL)
 * Como una revista: cada sección es una lista de filas con líneas finas y una
 * columna fija para el dato (año, fecha). Lectura horizontal, mucho aire.
 */

type P = { c: Contenido; revision: boolean };

export function Biografia({ c }: P) {
  return (
    <Bloque id="biografia" superficie="guinda">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <Titulo id="biografia" superficie="guinda" lateral>
            Biografía
          </Titulo>
        </div>
        <div className="lg:col-span-8">
          <p className="revelar max-w-[40ch] text-[22px] leading-[1.5] md:text-2xl lg:text-[28px] lg:leading-[1.45]">{c.biografia.texto}</p>
          {c.biografia.formacion && (
            <div className="mt-12 border-t border-(--sup-texto) pt-8 lg:mt-16">
              <h3 className="sr-only">Formación</h3>
              <Formacion formacion={c.biografia.formacion} />
            </div>
          )}
        </div>
      </div>
    </Bloque>
  );
}

export function Trayectoria({ c, revision }: P) {
  return (
    <Bloque id="trayectoria" superficie="blanco">
      <Titulo id="trayectoria" superficie="blanco">Trayectoria</Titulo>
      <ol className="mt-12 border-b border-(--sup-texto) lg:mt-16">
        {c.trayectoria.items.map((t, i) => (
          <li key={i} className="revelar grid gap-2 border-t border-(--sup-texto) py-7 lg:grid-cols-12 lg:gap-8 lg:py-9">
            <p className="text-[28px] leading-none font-black text-guinda tabular-nums lg:col-span-3 lg:text-[36px]">
              {periodo(t)}
              <PorVerificar visible={revision && !t.verificado} />
            </p>
            <p className="text-lg leading-snug font-bold lg:col-span-5 lg:text-xl">{t.cargo}</p>
            <div className="text-base leading-relaxed lg:col-span-4">
              <p>{t.partido}</p>
              {t.nota && <p className="mt-1">{t.nota}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Bloque>
  );
}

export function Acciones({ c, revision }: P) {
  return (
    <Bloque id="acciones" superficie="guinda">
      <Titulo id="acciones" superficie="guinda">Acciones</Titulo>
      <ul className="mt-12 border-b border-(--sup-texto) lg:mt-16">
        {c.acciones.items.map((a, i) => (
          <li key={i} className="revelar grid gap-3 border-t border-(--sup-texto) py-8 lg:grid-cols-12 lg:gap-8 lg:py-10">
            <p className="text-sm font-bold tabular-nums lg:col-span-3">
              {a.fecha === PENDIENTE ? a.fecha : <time dateTime={a.fecha}>{fechaLarga(a.fecha)}</time>}
              <PorVerificar visible={revision && !a.verificado} />
            </p>
            <div className="lg:col-span-6">
              <h3 className="text-xl leading-snug font-bold lg:text-2xl lg:leading-tight">{a.titulo}</h3>
              <p className="mt-3 max-w-[60ch] text-base leading-relaxed">{a.descripcion}</p>
            </div>
            <dl className="text-sm lg:col-span-3">
              <dt className="font-bold">Participación</dt>
              <dd className="mt-0.5 text-base">{participacion(a)}</dd>
              <dt className="mt-3 font-bold">Fuente</dt>
              <dd className="text-base">
                <FuenteEnlace fuente={a.fuente} />
              </dd>
            </dl>
          </li>
        ))}
      </ul>
    </Bloque>
  );
}

export function GaleriaSeccion({ c }: P) {
  return (
    <Bloque id="galeria" superficie="blanco">
      <Titulo id="galeria" superficie="blanco">Galería</Titulo>
      <div className="mt-6 lg:mt-8">
        <Galeria galeria={c.galeria} disposicion="destacada" />
      </div>
    </Bloque>
  );
}
