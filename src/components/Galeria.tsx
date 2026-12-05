import type { Perfil } from "../content/imagenes.ts";
import type { Contenido, FotoGaleria } from "../content/schema.ts";
import { PENDIENTE } from "../content/schema.ts";
import { fechaLarga } from "./fechas.ts";
import { Foto } from "./Foto.tsx";

/*
 * Galería: la primera foto va destacada con su contexto al lado; el resto en
 * cuadrícula. Cada foto se abre en un visor a pantalla completa, sin recorte.
 *
 * El visor usa la API nativa de popover: abre, cierra y responde a Esc sin
 * JavaScript. public/visor.js (mejora progresiva) añade la navegación
 * Anterior/Siguiente sin apilar visores, las flechas del teclado, el foco y el
 * bloqueo de scroll del fondo.
 */

const idVisor = (i: number) => `visor-${i + 1}`;

function Lupa() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="m12.5 12.5 4.5 4.5M8.5 6v5M6 8.5h5" />
    </svg>
  );
}

function Miniatura({ foto, perfil, indice, sizes }: { foto: FotoGaleria; perfil: Perfil; indice: number; sizes: string }) {
  if (foto.archivo === PENDIENTE) return <Foto foto={foto} perfil={perfil} sizes={sizes} />;
  return (
    <button
      type="button"
      popoverTarget={idVisor(indice)}
      className="group relative block w-full cursor-zoom-in rounded-lg text-left"
    >
      <span className="sr-only">Ampliar foto: </span>
      <Foto foto={foto} perfil={perfil} sizes={sizes} claseImg="miniatura-img" />
      {/* Siempre visible en pantallas táctiles; en equipos con ratón aparece al pasar o enfocar. */}
      <span
        aria-hidden="true"
        className="miniatura-lupa absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full bg-white text-guinda shadow-[0_2px_8px_rgb(3_29_45/0.25)]"
      >
        <Lupa />
      </span>
    </button>
  );
}

function Pie({ foto, destacado = false }: { foto: FotoGaleria; destacado?: boolean }) {
  return (
    <>
      {foto.fecha && foto.fecha !== PENDIENTE && (
        <p className="text-sm font-bold tabular-nums">
          <time dateTime={foto.fecha}>{fechaLarga(foto.fecha)}</time>
        </p>
      )}
      {foto.pie && (
        <p className={destacado ? "mt-2 text-xl leading-snug font-bold lg:text-2xl lg:leading-tight" : "mt-1 text-base leading-snug font-semibold"}>
          {foto.pie}
        </p>
      )}
      <p className={`${destacado ? "mt-3" : "mt-1"} text-[13px]`}>Foto: {foto.credito}</p>
    </>
  );
}

type PropsVisor = { foto: FotoGaleria; id: string; anterior: string; siguiente: string; posicion: number; total: number };

function Visor({ foto, id, anterior, siguiente, posicion, total }: PropsVisor) {
  const boton =
    "inline-flex min-h-11 items-center gap-2 rounded-lg border-2 border-white px-4 text-sm font-semibold transition-colors duration-150 hover:bg-white hover:text-azul";
  return (
    <div id={id} popover="auto" role="dialog" aria-label={foto.pie ?? foto.alt} className="visor sup-azul" data-visor="">
      <div className="visor-contenido mx-auto flex min-h-full w-full max-w-[1120px] flex-col px-4 py-4 md:px-8 md:py-6">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-semibold tabular-nums">
            {posicion} de {total}
          </p>
          <button type="button" popoverTarget={id} popoverTargetAction="hide" className={boton} data-visor-cerrar="">
            Cerrar
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="m3 3 10 10M13 3 3 13" />
            </svg>
          </button>
        </div>
        <figure className="flex flex-1 flex-col justify-center gap-4 py-4">
          <Foto foto={foto} perfil="detalle" sizes="(min-width: 1184px) 1120px, calc(100vw - 32px)" />
          <figcaption className="mx-auto w-full max-w-[65ch] text-center">
            <Pie foto={foto} />
          </figcaption>
        </figure>
        {total > 1 && (
          <div className="flex justify-between gap-3">
            <button type="button" popoverTarget={anterior} className={boton} data-visor-ir="anterior">
              <span aria-hidden="true">←</span> Anterior
            </button>
            <button type="button" popoverTarget={siguiente} className={boton} data-visor-ir="siguiente">
              Siguiente <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export type DisposicionGaleria = "destacada" | "columna" | "tira";

/**
 * - "destacada": la primera en grande con su pie al lado; el resto en cuadrícula.
 * - "columna": para una columna estrecha (2/3): la primera a todo el ancho, el resto en 3.
 * - "tira": todas del mismo tamaño en una fila que se desliza (scroll nativo con snap).
 */
export function Galeria({ galeria, disposicion = "destacada" }: { galeria: Contenido["galeria"]; disposicion?: DisposicionGaleria }) {
  const [destacada, ...resto] = galeria.fotos;
  if (!destacada) return null;
  // Solo las fotos con archivo tienen visor; Anterior/Siguiente recorren esas, en círculo.
  const conVisor = galeria.fotos.map((f, i) => ({ f, id: idVisor(i) })).filter(({ f }) => f.archivo !== PENDIENTE);
  // Con 4 o más fotos en la cuadrícula, 4 columnas en escritorio; con menos, 3 (sin huecos).
  const cuatro = resto.length >= 4;
  const sizesResto = cuatro
    ? "(min-width: 1280px) 262px, (min-width: 1024px) calc((100vw - 152px) / 4), (min-width: 768px) calc((100vw - 104px) / 3), calc((100vw - 60px) / 2)"
    : "(min-width: 1280px) 357px, (min-width: 768px) calc((100vw - 128px) / 3), calc((100vw - 60px) / 2)";

  const descripcion = galeria.descripcion && (
    <p className="max-w-[60ch] text-base leading-relaxed md:text-lg">{galeria.descripcion}</p>
  );

  const visores = conVisor.map(({ f, id }, k) => (
    <Visor
      key={id}
      foto={f}
      id={id}
      anterior={conVisor[(k - 1 + conVisor.length) % conVisor.length]!.id}
      siguiente={conVisor[(k + 1) % conVisor.length]!.id}
      posicion={k + 1}
      total={conVisor.length}
    />
  ));

  if (disposicion === "tira") {
    return (
      <>
        {descripcion}
        <ul
          aria-label="Fotos de la galería; desliza para ver más"
          className="revelar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-color:currentColor_transparent] lg:mt-10 lg:gap-6"
        >
          {galeria.fotos.map((f, i) => (
            <li key={i} className="w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-[calc((100%-3rem)/3)]">
              <figure>
                <Miniatura foto={f} perfil="galeria" indice={i} sizes="(min-width: 1280px) 357px, (min-width: 1024px) 31vw, (min-width: 640px) 45vw, 78vw" />
                <figcaption className="mt-3">
                  <Pie foto={f} />
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        {visores}
      </>
    );
  }

  if (disposicion === "columna") {
    return (
      <>
        {descripcion}
        <figure className="revelar mt-8">
          <Miniatura foto={destacada} perfil="destacada" indice={0} sizes="(min-width: 1280px) 736px, (min-width: 1024px) calc((100vw - 80px) * 0.66), calc(100vw - 48px)" />
          <figcaption className="mt-3">
            <Pie foto={destacada} destacado />
          </figcaption>
        </figure>
        {resto.length > 0 && (
          <ul className="revelar mt-8 grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5">
            {resto.map((f, i) => (
              <li key={i}>
                <figure>
                  <Miniatura foto={f} perfil="galeria" indice={i + 1} sizes="(min-width: 1280px) 235px, (min-width: 768px) calc((100vw - 104px) / 3 * 0.66), calc((100vw - 60px) / 2)" />
                  <figcaption className="mt-2">
                    <Pie foto={f} />
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}
        {visores}
      </>
    );
  }

  return (
    <>
      {descripcion}

      <figure className="revelar mt-8 grid gap-5 lg:mt-10 lg:grid-cols-3 lg:items-end lg:gap-8">
        <div className="lg:col-span-2">
          <Miniatura
            foto={destacada}
            perfil="destacada"
            indice={0}
            sizes="(min-width: 1280px) 736px, (min-width: 1024px) calc((100vw - 80px) * 0.66), calc(100vw - 48px)"
          />
        </div>
        <figcaption className="lg:pb-2">
          <Pie foto={destacada} destacado />
        </figcaption>
      </figure>

      {resto.length > 0 && (
        <ul className={`revelar mt-10 grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5 lg:mt-12 lg:gap-x-6 ${cuatro ? "lg:grid-cols-4" : ""}`}>
          {resto.map((f, i) => (
            <li key={i}>
              <figure>
                <Miniatura foto={f} perfil="galeria" indice={i + 1} sizes={sizesResto} />
                <figcaption className="mt-2">
                  <Pie foto={f} />
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}

      {visores}
    </>
  );
}
