import type { Contenido } from "../content/schema.ts";
import { Contenedor } from "./Contenedor.tsx";
import { Foto } from "./Foto.tsx";

/**
 * El nombre se escala con el ancho de SU columna (container query), no del
 * viewport: "MARCO" mide 4.08 em en Montserrat 900, así que 20cqi entra en
 * cualquier columna y 24cqi da ~128 px en la columna de 528 px de escritorio.
 */
export function Portada({ perfil }: { perfil: Contenido["perfil"] }) {
  const lineas = perfil.nombre.split(/\s+/);
  return (
    <header id="inicio" className="sup-blanco">
      <Contenedor className="grid gap-8 pt-6 pb-12 md:gap-10 md:pt-10 md:pb-16 lg:grid-cols-2 lg:items-center lg:gap-16 lg:pt-8 lg:pb-20">
        <div className="@container">
          <h1>
            <span className="block text-[max(3.25rem,min(8rem,20cqi))] leading-[0.9] font-black tracking-[-0.02em] text-guinda uppercase lg:text-[max(3.25rem,min(8rem,24cqi))]">
              {lineas.map((l, i) => (
                <span key={l} className={`entrada block ${i > 0 ? "entrada-2" : ""}`}>
                  {l}
                </span>
              ))}
            </span>
            <span className="entrada entrada-3 mt-4 block text-[22px] leading-tight font-bold md:mt-6 md:text-[28px] lg:text-[36px]">
              {perfil.apellidos}
            </span>
          </h1>
          <p className="entrada entrada-4 mt-2 text-sm md:text-base lg:mt-3 lg:text-lg">{perfil.cargo}</p>
        </div>
        <figure className="entrada-foto w-full md:max-w-[480px] lg:max-w-[440px] lg:justify-self-end">
          <Foto
            foto={perfil.foto}
            perfil="portada"
            sizes="(min-width: 1024px) 440px, (min-width: 768px) 480px, calc(100vw - 48px)"
            prioridad
          />
        </figure>
      </Contenedor>
    </header>
  );
}
