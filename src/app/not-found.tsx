import type { Metadata } from "next";
import { Contenedor } from "../components/Contenedor.tsx";
import { Nav } from "../components/Nav.tsx";
import { Pie } from "../components/Pie.tsx";
import { contenido } from "../content/load.ts";

/*
 * 404 en español. Next la exporta como out/404.html y Vercel la sirve con
 * estado 404 para cualquier ruta que no exista (incluidos enlaces antiguos
 * que circulen del dominio). Next añade noindex por su cuenta.
 */
export function generateMetadata(): Metadata {
  const { contenido: c } = contenido();
  // Sustituye el «index, follow» del layout: una 404 nunca se indexa.
  return { title: `Página no encontrada · ${c.sitio.titulo}`, robots: { index: false, follow: true } };
}

export default function NoEncontrada() {
  const { contenido: c } = contenido();
  return (
    <>
      {/* Ocupa toda la pantalla: el pie queda abajo aunque el contenido sea corto. */}
      <div className="flex min-h-svh flex-col">
        <Nav base="/" />
        <main id="contenido" className="sup-blanco flex flex-1 items-center">
          <Contenedor className="flex flex-col gap-6 py-16 lg:py-24">
            <h1 className="entrada max-w-[14ch] text-[clamp(2.25rem,9vw,4.5rem)] leading-[0.95] font-black text-guinda uppercase">
              Esta página no existe
            </h1>
            <p className="entrada entrada-3 max-w-[48ch] text-base leading-relaxed md:text-lg">
              Es posible que el enlace sea antiguo o tenga un error. Toda la información está en la página principal.
            </p>
            <p className="entrada entrada-4">
              <a
                href="/"
                className="inline-flex min-h-12 items-center rounded-lg border-2 border-azul px-5 text-sm font-semibold transition-colors duration-150 hover:bg-azul hover:text-white md:text-[15px]"
              >
                Ir a la página principal
              </a>
            </p>
          </Contenedor>
        </main>
        <Pie perfil={c.perfil} legal={c.legal} />
      </div>
    </>
  );
}
