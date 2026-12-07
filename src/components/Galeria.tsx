import type { Perfil } from "../content/imagenes.ts";
import type { Contenido, FotoGaleria } from "../content/schema.ts";
import { PENDIENTE } from "../content/schema.ts";
import { Bloque, Titulo } from "./Bloque.tsx";
import { fechaLarga } from "./fechas.ts";
import { Foto } from "./Foto.tsx";

/*
 * Galería: tira de fotos que se desliza. Cada foto se abre en un visor a
 * pantalla completa, sin recorte.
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

type PropsMiniatura = { foto: FotoGaleria; perfil: Perfil; indice: number; sizes: string; duplicado?: boolean };

/** `duplicado`: copia para el bucle continuo; se puede tocar pero no recibe foco (tabIndex -1). */
function Miniatura({ foto, perfil, indice, sizes, duplicado = false }: PropsMiniatura) {
  if (foto.archivo === PENDIENTE) return <Foto foto={foto} perfil={perfil} sizes={sizes} />;
  return (
    <button
      type="button"
      tabIndex={duplicado ? -1 : undefined}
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

function Pie({ foto }: { foto: FotoGaleria }) {
  return (
    <>
      {foto.fecha && foto.fecha !== PENDIENTE && (
        <p className="text-sm font-bold tabular-nums">
          <time dateTime={foto.fecha}>{fechaLarga(foto.fecha)}</time>
        </p>
      )}
      {foto.pie && (
        <p className="mt-1 text-base leading-snug font-semibold">
          {foto.pie}
        </p>
      )}
      <p className="mt-1 text-sm">Foto: {foto.credito}</p>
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

const ITEM = "w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-[360px]";
const SIZES = "(min-width: 1024px) 360px, (min-width: 640px) 45vw, 78vw";

/**
 * Galería: todas las fotos del mismo tamaño en una tira que se desliza (scroll
 * nativo con snap; la siguiente foto asoma para invitar a deslizar). Cada foto
 * abre el visor a pantalla completa.
 */
export function Galeria({ galeria }: { galeria: Contenido["galeria"] }) {
  if (galeria.fotos.length === 0) return null;
  // Solo las fotos con archivo tienen visor; Anterior/Siguiente recorren esas, en círculo.
  const conVisor = galeria.fotos.map((f, i) => ({ f, id: idVisor(i) })).filter(({ f }) => f.archivo !== PENDIENTE);
  return (
    <Bloque id="galeria" superficie="blanco" className="@container">
      <Titulo id="galeria" superficie="blanco">
        Galería
      </Titulo>
      {galeria.descripcion && <p className="mt-6 max-w-[60ch] text-base leading-relaxed md:text-lg lg:mt-8">{galeria.descripcion}</p>}
      {/*
        Tira a todo el ancho de la pantalla (.sangria-total en globals.css): sale del
        contenedor hasta los bordes y la primera foto queda alineada con el contenido.
        Las copias del final cierran el bucle continuo de public/carrusel.js: van
        ocultas en el HTML (sin JavaScript no se repiten fotos), aria-hidden y sin foco.
      */}
      <ul
        aria-label="Fotos de la galería"
        data-carrusel
        className="sangria-total revelar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 lg:mt-12 lg:gap-6"
      >
        {galeria.fotos.map((f, i) => (
          <li key={i} className={ITEM}>
            <figure>
              <Miniatura foto={f} perfil="galeria" indice={i} sizes={SIZES} />
              <figcaption className="mt-3">
                <Pie foto={f} />
              </figcaption>
            </figure>
          </li>
        ))}
        {galeria.fotos.map((f, i) => (
          <li key={`copia-${i}`} className={ITEM} aria-hidden="true" data-carrusel-copia hidden>
            <figure>
              <Miniatura foto={f} perfil="galeria" indice={i} sizes={SIZES} duplicado />
              <figcaption className="mt-3">
                <Pie foto={f} />
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {conVisor.map(({ f, id }, k) => (
        <Visor
          key={id}
          foto={f}
          id={id}
          anterior={conVisor[(k - 1 + conVisor.length) % conVisor.length]!.id}
          siguiente={conVisor[(k + 1) % conVisor.length]!.id}
          posicion={k + 1}
          total={conVisor.length}
        />
      ))}
    </Bloque>
  );
}
