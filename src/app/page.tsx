import { Acciones } from "../components/Acciones.tsx";
import { AvisoPrevia } from "../components/AvisoPrevia.tsx";
import { Biografia } from "../components/Biografia.tsx";
import { Galeria } from "../components/Galeria.tsx";
import { Nav } from "../components/Nav.tsx";
import { Pie } from "../components/Pie.tsx";
import { Portada } from "../components/Portada.tsx";
import { Redes } from "../components/Redes.tsx";
import { Trayectoria } from "../components/Trayectoria.tsx";
import { DatosEstructurados } from "../components/DatosEstructurados.tsx";
import { contenido } from "../content/load.ts";
import { urlBase } from "../content/sitio.ts";

/*
 * Diseño «Destacado» (elegido el 7-dic-2026) sobre la alternancia de fondos «A»:
 * biografía guinda, trayectoria blanco, acciones guinda, galería blanco.
 */
export default function Page() {
  const { contenido: c, modo, fuente, pendientes } = contenido();
  const revision = modo === "preview";

  return (
    <>
      <a
        href="#contenido"
        className="sup-azul sr-only rounded-lg px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-10"
      >
        Saltar al contenido
      </a>
      <AvisoPrevia modo={modo} fuente={fuente} pendientes={pendientes.length} />
      <Nav />
      <main id="contenido">
        <Portada perfil={c.perfil} />

        <Biografia biografia={c.biografia} />
        <Trayectoria items={c.trayectoria.items} revision={revision} />
        <Acciones items={c.acciones.items} revision={revision} />
        <Galeria galeria={c.galeria} />

        {/* Galería y redes comparten fondo blanco: una línea las separa. */}
        <Redes redes={c.redes} revision={revision} divisoria />
      </main>
      <Pie perfil={c.perfil} legal={c.legal} />
      <DatosEstructurados c={c} url={urlBase().toString()} />
      {/* Mejoras progresivas de la galería: visor y carrusel automático. */}
      <script src="/visor.js" defer />
      <script src="/carrusel.js" defer />
    </>
  );
}
