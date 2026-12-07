import type { Contenido } from "../content/schema.ts";
import { Bloque, Titulo } from "./Bloque.tsx";

/** Separa la primera oración del resto: la primera se presenta como declaración. */
export function partir(texto: string): [string, string] {
  const m = /^(.+?[.!?])\s+(.+)$/s.exec(texto.trim());
  return m ? [m[1]!, m[2]!] : [texto, ""];
}

function Formacion({ formacion }: { formacion: NonNullable<Contenido["biografia"]["formacion"]> }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2 md:gap-8">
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

/** Biografía: la primera oración en grande; el resto y la formación, debajo. */
export function Biografia({ biografia }: { biografia: Contenido["biografia"] }) {
  const [primera, resto] = partir(biografia.texto);
  return (
    <Bloque id="biografia" superficie="guinda">
      <Titulo id="biografia" superficie="guinda">
        Biografía
      </Titulo>
      <p className="revelar mt-10 max-w-[32ch] text-2xl leading-[1.3] font-semibold md:text-[32px] lg:mt-14 lg:text-[38px] lg:leading-[1.2]">
        {primera}
      </p>
      {(resto || biografia.formacion) && (
        <div className="mt-12 grid gap-10 border-t border-(--sup-texto) pt-10 lg:mt-16 lg:grid-cols-12 lg:gap-8">
          {resto && <p className="max-w-[48ch] text-lg leading-relaxed lg:col-span-5">{resto}</p>}
          {biografia.formacion && (
            <div className="lg:col-span-6 lg:col-start-7">
              <h3 className="sr-only">Formación</h3>
              <Formacion formacion={biografia.formacion} />
            </div>
          )}
        </div>
      )}
    </Bloque>
  );
}
