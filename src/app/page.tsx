import { Acciones } from "../components/Acciones.tsx";
import { AvisoPrevia } from "../components/AvisoPrevia.tsx";
import { Galeria } from "../components/Galeria.tsx";
import { Nav } from "../components/Nav.tsx";
import { Pie } from "../components/Pie.tsx";
import { Portada } from "../components/Portada.tsx";
import { Redes } from "../components/Redes.tsx";
import { Seccion } from "../components/Seccion.tsx";
import { Trayectoria } from "../components/Trayectoria.tsx";
import { DatosEstructurados } from "../components/DatosEstructurados.tsx";
import { contenido } from "../content/load.ts";
import { urlBase } from "../content/sitio.ts";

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

        <Seccion id="biografia" titulo="Biografía" superficie="guinda" lateral>
          <p className="max-w-[60ch] text-[17px] leading-[1.7] md:text-lg lg:text-[22px]">{c.biografia.texto}</p>
        </Seccion>

        <Seccion id="trayectoria" titulo="Trayectoria" superficie="guinda" divisoria>
          <Trayectoria items={c.trayectoria.items} revision={revision} />
        </Seccion>

        <Seccion id="acciones" titulo="Acciones" superficie="guinda" divisoria>
          <Acciones items={c.acciones.items} revision={revision} />
        </Seccion>

        <Seccion id="galeria" titulo="Galería" superficie="guinda" divisoria>
          <Galeria galeria={c.galeria} />
        </Seccion>

        <Redes redes={c.redes} revision={revision} />
      </main>
      <Pie perfil={c.perfil} legal={c.legal} />
      <DatosEstructurados c={c} url={urlBase().toString()} />
      {/* Mejora progresiva del visor de la galería (ver public/visor.js). */}
      <script src="/visor.js" defer />
    </>
  );
}
