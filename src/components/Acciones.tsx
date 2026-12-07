import type { Accion, Contenido } from "../content/schema.ts";
import { PENDIENTE } from "../content/schema.ts";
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

export function Acciones({ items, revision }: { items: Contenido["acciones"]["items"]; revision: boolean }) {
  return (
    <ul className="grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-14">
      {items.map((a, i) => (
        <li key={i}>
          <article className="revelar flex h-full flex-col border-t border-(--sup-texto) pt-4 lg:pt-5">
            <p className="text-sm font-bold">
              {a.fecha === PENDIENTE ? a.fecha : <time dateTime={a.fecha}>{fechaLarga(a.fecha)}</time>}
              <PorVerificar visible={revision && !a.verificado} />
            </p>
            <h3 className="mt-3 text-lg leading-snug font-bold lg:text-2xl lg:leading-tight">{a.titulo}</h3>
            <p className="mt-3 text-[15px] leading-relaxed lg:text-base">{a.descripcion}</p>
            <dl className="mt-auto pt-5 text-sm">
              <div className="flex gap-1.5">
                <dt className="font-semibold">Participación:</dt>
                <dd>{participacion(a)}</dd>
              </div>
              <div className="flex items-start gap-1.5">
                <dt className="flex min-h-11 items-center font-semibold">Fuente:</dt>
                <dd>
                  {a.fuente.url === PENDIENTE ? (
                    <span className="flex min-h-11 items-center">{a.fuente.nombre}</span>
                  ) : (
                    <a
                      href={a.fuente.url}
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 underline decoration-1 underline-offset-4 transition-[text-decoration-thickness] duration-150 hover:decoration-2"
                    >
                      {a.fuente.nombre}
                      <Flecha />
                      <span className="sr-only">(sitio externo)</span>
                    </a>
                  )}
                </dd>
              </div>
            </dl>
          </article>
        </li>
      ))}
    </ul>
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
