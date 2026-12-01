import { imagen, srcset } from "../content/imagenes.ts";
import type { Foto as FotoDatos } from "../content/schema.ts";
import { PENDIENTE } from "../content/schema.ts";

type Props = {
  foto: FotoDatos;
  proporcion: "4/5" | "1/1";
  /** Ancho con que se muestra en cada breakpoint, para que el navegador elija la variante. */
  sizes: string;
  prioridad?: boolean;
};

const CAJA = { "4/5": "aspect-[4/5]", "1/1": "aspect-square" } as const;
const PERFIL = { "4/5": "portada", "1/1": "galeria" } as const;

/**
 * La caja reserva su espacio con aspect-ratio antes de que cargue la imagen
 * (sin CLS). AVIF primero, WebP como respaldo; las variantes ya vienen
 * recortadas a la proporción. Si la foto falta, un hueco con el texto
 * alternativo, nunca una imagen rota.
 */
export function Foto({ foto, proporcion, sizes, prioridad = false }: Props) {
  const caja = `overflow-hidden rounded-lg ${CAJA[proporcion]}`;
  if (foto.archivo === PENDIENTE) {
    return (
      <div className={`${caja} flex items-center justify-center bg-current/10 p-4 text-center text-sm`} role="img" aria-label={foto.alt}>
        Foto pendiente
      </div>
    );
  }
  const { variantes } = imagen(foto.archivo, PERFIL[proporcion]);
  const mayor = variantes.webp[variantes.webp.length - 1]!;
  const [pw, ph] = proporcion.split("/").map(Number) as [number, number];
  return (
    <picture className={`block ${caja}`}>
      <source type="image/avif" srcSet={srcset(variantes.avif)} sizes={sizes} />
      <img
        src={mayor.src}
        srcSet={srcset(variantes.webp)}
        sizes={sizes}
        alt={foto.alt}
        width={mayor.ancho}
        height={Math.round((mayor.ancho * ph) / pw)}
        loading={prioridad ? "eager" : "lazy"}
        fetchPriority={prioridad ? "high" : "auto"}
        decoding="async"
        className="h-full w-full object-cover"
      />
    </picture>
  );
}
