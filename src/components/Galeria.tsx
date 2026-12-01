import type { Contenido } from "../content/schema.ts";
import { Foto } from "./Foto.tsx";

export function Galeria({ fotos }: { fotos: Contenido["galeria"]["fotos"] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4 lg:gap-6">
      {fotos.map((f, i) => (
        <li key={i}>
          <figure>
            <Foto
              foto={f}
              proporcion="1/1"
              sizes="(min-width: 1280px) 262px, (min-width: 1024px) calc((100vw - 152px) / 4), (min-width: 768px) calc((100vw - 104px) / 3), calc((100vw - 60px) / 2)"
            />
            <figcaption className="mt-2 text-xs leading-snug">Foto: {f.credito}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
