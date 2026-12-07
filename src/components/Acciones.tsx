import type { Accion, Contenido } from "../content/schema.ts";
import { PENDIENTE } from "../content/schema.ts";
import { Bloque, Titulo } from "./Bloque.tsx";
import { fechaLarga } from "./fechas.ts";
import { PorVerificar } from "./PorVerificar.tsx";

const ROL: Record<Exclude<Accion["rol"], typeof PENDIENTE>, string> = {
  autor: "Autor",
  coautor: "Coautor",
  voto: "Voto",
  otro: "Participación",
};

export function participacion(a: Accion): string {
  if (a.rol === PENDIENTE) return PENDIENTE;
  if (a.rol === "otro" && a.rolDetalle) return a.rolDetalle.charAt(0).toUpperCase() + a.rolDetalle.slice(1);
  return a.rolDetalle ? `${ROL[a.rol]} ${a.rolDetalle}` : ROL[a.rol];
}

export function Flecha() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 3h8v8M13 3 3 13" />
    </svg>
  );
}

/** La acción más reciente en grande; las demás en una lista al lado. */
export function Acciones({ items, revision }: { items: Contenido["acciones"]["items"]; revision: boolean }) {
  const [principal, ...otras] = items;
  if (!principal) return null;
  const fecha = (f: string) => (f === PENDIENTE ? f : <time dateTime={f}>{fechaLarga(f)}</time>);
  return (
    <Bloque id="acciones" superficie="guinda">
      <Titulo id="acciones" superficie="guinda">
        Acciones
      </Titulo>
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

/** Enlace a la fuente de una acción (o su nombre, si aún no hay URL). Área táctil de 44 px. */
export function FuenteEnlace({ fuente }: { fuente: Accion["fuente"] }) {
  if (fuente.url === PENDIENTE) return <span className="inline-flex min-h-11 items-center">{fuente.nombre}</span>;
  return (
    <a
      href={fuente.url}
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-1.5 underline decoration-1 underline-offset-4 transition-[text-decoration-thickness] duration-150 hover:decoration-2"
    >
      {fuente.nombre}
      <Flecha />
      <span className="sr-only">(sitio externo)</span>
    </a>
  );
}
