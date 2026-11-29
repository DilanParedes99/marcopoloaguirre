import type { Foto as FotoDatos } from "../content/schema.ts";
import { PENDIENTE } from "../content/schema.ts";

type Props = {
  foto: FotoDatos;
  /** Proporción de la caja, p. ej. "4 / 5". La foto se recorta para llenarla. */
  proporcion: "4 / 5" | "1 / 1";
  prioridad?: boolean;
  className?: string;
};

/**
 * La caja reserva su espacio con aspect-ratio antes de que cargue la imagen,
 * así no hay saltos de diseño (CLS). Si la foto falta, se muestra un hueco
 * con el texto alternativo, nunca una imagen rota.
 */
export function Foto({ foto, proporcion, prioridad = false, className = "" }: Props) {
  const [w, h] = proporcion === "4 / 5" ? [1600, 2000] : [1600, 1600];
  return (
    <div className={`overflow-hidden rounded-lg ${className}`} style={{ aspectRatio: proporcion }}>
      {foto.archivo === PENDIENTE ? (
        <div className="flex h-full items-center justify-center bg-current/10 p-4 text-center text-sm" role="img" aria-label={foto.alt}>
          Foto pendiente
        </div>
      ) : (
        <img
          src={`/fotos/${foto.archivo}`}
          alt={foto.alt}
          width={w}
          height={h}
          loading={prioridad ? "eager" : "lazy"}
          fetchPriority={prioridad ? "high" : "auto"}
          decoding="async"
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}
