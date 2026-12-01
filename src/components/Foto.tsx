import { imagen, srcset, type Perfil } from "../content/imagenes.ts";
import type { Foto as FotoDatos } from "../content/schema.ts";
import { PENDIENTE } from "../content/schema.ts";

type Props = {
  foto: Pick<FotoDatos, "archivo" | "alt">;
  /** Uso de la foto: decide el recorte (ver scripts/optimize-images.mjs). */
  perfil: Perfil;
  /** Ancho con que se muestra en cada breakpoint, para que el navegador elija la variante. */
  sizes: string;
  prioridad?: boolean;
  /** Clases extra para la <img> (p. ej. el zoom al pasar el ratón). */
  claseImg?: string;
};

/** Caja con proporción fija: reserva el espacio antes de cargar (sin CLS). "detalle" no recorta. */
const CAJA: Record<Perfil, string> = {
  portada: "aspect-[4/5] overflow-hidden rounded-lg",
  destacada: "aspect-[3/2] overflow-hidden rounded-lg",
  galeria: "aspect-square overflow-hidden rounded-lg",
  detalle: "",
};

/**
 * AVIF primero, WebP como respaldo; las variantes ya vienen recortadas.
 * Si la foto falta, un hueco con el texto alternativo, nunca una imagen rota.
 */
export function Foto({ foto, perfil, sizes, prioridad = false, claseImg = "" }: Props) {
  if (foto.archivo === PENDIENTE) {
    return (
      <div
        className={`${CAJA[perfil] || "aspect-[3/2] rounded-lg"} flex items-center justify-center bg-current/10 p-4 text-center text-sm`}
        role="img"
        aria-label={foto.alt}
      >
        Foto pendiente
      </div>
    );
  }
  const procesada = imagen(foto.archivo, perfil);
  if (!procesada) {
    // Solo ocurre en `npm run dev` (en el build es un error): avisa en vez de romper la página.
    return (
      <div
        className={`${CAJA[perfil] || "aspect-[3/2] rounded-lg"} flex items-center justify-center bg-current/10 p-4 text-center text-sm`}
        role="img"
        aria-label={foto.alt}
      >
        Foto sin procesar. Reinicia npm run dev.
      </div>
    );
  }
  const { variantes } = procesada;
  const mayor = variantes.webp[variantes.webp.length - 1]!;
  const detalle = perfil === "detalle";
  return (
    <picture className={`block ${CAJA[perfil]}`}>
      <source type="image/avif" srcSet={srcset(variantes.avif)} sizes={sizes} />
      <img
        src={mayor.src}
        srcSet={srcset(variantes.webp)}
        sizes={sizes}
        alt={foto.alt}
        width={mayor.ancho}
        height={mayor.alto}
        loading={prioridad ? "eager" : "lazy"}
        fetchPriority={prioridad ? "high" : "auto"}
        decoding="async"
        className={
          detalle
            ? `mx-auto h-auto max-h-[calc(100svh-17rem)] w-auto max-w-full rounded-md object-contain ${claseImg}`
            : `h-full w-full object-cover ${claseImg}`
        }
      />
    </picture>
  );
}
