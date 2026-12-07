import type { Contenido } from "../../content/schema.ts";
import { PENDIENTE } from "../../content/schema.ts";
import { FuenteEnlace, participacion } from "../Acciones.tsx";
import { fechaLarga } from "../fechas.ts";
import { Galeria } from "../Galeria.tsx";
import { PorVerificar } from "../PorVerificar.tsx";
import { Bloque, Formacion, periodo, Titulo } from "./comun.tsx";

/*
 * OPCIÓN 3 · DESTACADO (TEMPORAL)
 * Narrativa: cada sección abre con lo más importante en grande y deja el resto
 * en segundo plano. Biografía como declaración, trayectoria como línea de tiempo,
 * la acción más reciente destacada y la galería en una tira que se desliza.
 */

type P = { c: Contenido; revision: boolean };

/** Separa la primera oración del resto (para la declaración de la biografía). */
function partir(texto: string): [string, string] {
  const m = /^(.+?[.!?])\s+(.+)$/s.exec(texto.trim());
  return m ? [m[1]!, m[2]!] : [texto, ""];
}

export function Biografia({ c }: P) {
  const [primera, resto] = partir(c.biografia.texto);
  return (
    <Bloque id="biografia" superficie="guinda">
      <Titulo id="biografia" superficie="guinda">Biografía</Titulo>
      <p className="revelar mt-10 max-w-[32ch] text-2xl leading-[1.3] font-semibold md:text-[32px] lg:mt-14 lg:text-[38px] lg:leading-[1.2]">
        {primera}
      </p>
      {(resto || c.biografia.formacion) && (
        <div className="mt-12 grid gap-10 border-t border-(--sup-texto) pt-10 lg:mt-16 lg:grid-cols-12 lg:gap-8">
          {resto && <p className="max-w-[48ch] text-lg leading-relaxed lg:col-span-5">{resto}</p>}
          {c.biografia.formacion && (
            <div className="lg:col-span-6 lg:col-start-7">
              <h3 className="sr-only">Formación</h3>
              <Formacion formacion={c.biografia.formacion} />
            </div>
          )}
        </div>
      )}
    </Bloque>
  );
}

export function Trayectoria({ c, revision }: P) {
  // Línea de tiempo: de la más antigua a la más reciente, de izquierda a derecha.
  const items = [...c.trayectoria.items].reverse();
  return (
    <Bloque id="trayectoria" superficie="blanco">
      <Titulo id="trayectoria" superficie="blanco">Trayectoria</Titulo>
      <ol className="mt-12 grid gap-10 lg:mt-16 lg:auto-cols-fr lg:grid-flow-col lg:gap-6">
        {items.map((t, i) => {
          const actual = t.fin === "actual";
          return (
            <li
              key={i}
              className="revelar relative border-l-2 border-guinda pl-7 lg:border-t-2 lg:border-l-0 lg:pt-8 lg:pl-0"
            >
              <span
                aria-hidden="true"
                className={`absolute top-1 -left-[9px] size-4 rounded-full border-2 border-guinda lg:-top-[9px] lg:left-0 ${actual ? "bg-guinda" : "bg-white"}`}
              />
              <p className="text-2xl leading-none font-black text-guinda tabular-nums lg:text-[28px]">
                {periodo(t)}
                <PorVerificar visible={revision && !t.verificado} />
              </p>
              <p className="mt-3 text-base leading-snug font-bold">{t.cargo}</p>
              <p className="mt-1 text-base">{t.partido}</p>
              {t.nota && <p className="mt-2 text-sm leading-relaxed">{t.nota}</p>}
            </li>
          );
        })}
      </ol>
    </Bloque>
  );
}

export function Acciones({ c, revision }: P) {
  const [principal, ...otras] = c.acciones.items;
  if (!principal) return null;
  const fecha = (f: string) => (f === PENDIENTE ? f : <time dateTime={f}>{fechaLarga(f)}</time>);
  return (
    <Bloque id="acciones" superficie="guinda">
      <Titulo id="acciones" superficie="guinda">Acciones</Titulo>
      <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-8">
        <article className="revelar lg:col-span-7">
          <p className="text-sm font-bold tabular-nums">
            {fecha(principal.fecha)}
            <PorVerificar visible={revision && !principal.verificado} />
          </p>
          <h3 className="mt-3 max-w-[22ch] text-[28px] leading-[1.15] font-bold lg:text-[40px] lg:leading-[1.1]">{principal.titulo}</h3>
          <p className="mt-5 max-w-[52ch] text-lg leading-relaxed">{principal.descripcion}</p>
          <p className="mt-5 text-sm">
            <span className="font-bold">Participación:</span> {participacion(principal)}
          </p>
          <p className="text-sm">
            <span className="font-bold">Fuente: </span>
            <FuenteEnlace fuente={principal.fuente} />
          </p>
        </article>
        {otras.length > 0 && (
          <ul className="border-b border-(--sup-texto) lg:col-span-5">
            {otras.map((a, i) => (
              <li key={i} className="revelar border-t border-(--sup-texto) py-6">
                <p className="text-sm font-bold tabular-nums">
                  {fecha(a.fecha)}
                  <PorVerificar visible={revision && !a.verificado} />
                </p>
                <h3 className="mt-2 text-lg leading-snug font-bold">{a.titulo}</h3>
                <p className="mt-2 text-base leading-relaxed">{a.descripcion}</p>
                <p className="mt-2 text-sm">
                  <span className="font-bold">Participación:</span> {participacion(a)}
                </p>
                <p className="text-sm">
                  <span className="font-bold">Fuente: </span>
                  <FuenteEnlace fuente={a.fuente} />
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Bloque>
  );
}

export function GaleriaSeccion({ c }: P) {
  return (
    <Bloque id="galeria" superficie="blanco">
      <Titulo id="galeria" superficie="blanco">Galería</Titulo>
      <div className="mt-6 lg:mt-8">
        <Galeria galeria={c.galeria} disposicion="tira" />
      </div>
    </Bloque>
  );
}
