import { Acciones } from "../components/Acciones.tsx";
import { AvisoPrevia } from "../components/AvisoPrevia.tsx";
import { Galeria } from "../components/Galeria.tsx";
import { Nav } from "../components/Nav.tsx";
import { Pie } from "../components/Pie.tsx";
import { Portada } from "../components/Portada.tsx";
import { Redes } from "../components/Redes.tsx";
import { Seccion, type Superficie } from "../components/Seccion.tsx";
import { Trayectoria } from "../components/Trayectoria.tsx";
import { DatosEstructurados } from "../components/DatosEstructurados.tsx";
import { contenido } from "../content/load.ts";
import { urlBase } from "../content/sitio.ts";

/*
 * TEMPORAL (propuestas de seccionado, 5-dic-2026): PROPUESTA=a|b|c en el build
 * cambia la superficie de cada sección para comparar. Se elimina al elegir una.
 */
type Disposicion = {
  biografia: Superficie;
  trayectoria: Superficie;
  acciones: Superficie;
  galeria: Superficie;
  encabezado: "normal" | "banda";
};
const PROPUESTAS: Record<string, Disposicion> = {
  actual: { biografia: "guinda", trayectoria: "guinda", acciones: "guinda", galeria: "guinda", encabezado: "normal" },
  a: { biografia: "guinda", trayectoria: "blanco", acciones: "guinda", galeria: "blanco", encabezado: "normal" },
  b: { biografia: "blanco", trayectoria: "blanco", acciones: "blanco", galeria: "blanco", encabezado: "banda" },
  c: { biografia: "guinda", trayectoria: "blanco", acciones: "guinda", galeria: "azul", encabezado: "normal" },
};
const d = PROPUESTAS[process.env.PROPUESTA ?? "actual"] ?? PROPUESTAS.actual!;
const orden = [d.biografia, d.trayectoria, d.acciones, d.galeria, "blanco" as Superficie];
/** Línea divisoria solo si la sección anterior tiene el mismo fondo (y no hay banda de título). */
const div = (i: number) => d.encabezado === "normal" && i > 0 && orden[i] === orden[i - 1];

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

        <Seccion id="biografia" titulo="Biografía" superficie={d.biografia} encabezado={d.encabezado} lateral>
          <p className="max-w-[60ch] text-[17px] leading-[1.7] md:text-lg lg:text-[22px]">{c.biografia.texto}</p>
        </Seccion>

        <Seccion id="trayectoria" titulo="Trayectoria" superficie={d.trayectoria} encabezado={d.encabezado} divisoria={div(1)}>
          <Trayectoria items={c.trayectoria.items} revision={revision} />
        </Seccion>

        <Seccion id="acciones" titulo="Acciones" superficie={d.acciones} encabezado={d.encabezado} divisoria={div(2)}>
          <Acciones items={c.acciones.items} revision={revision} />
        </Seccion>

        <Seccion id="galeria" titulo="Galería" superficie={d.galeria} encabezado={d.encabezado} divisoria={div(3)}>
          <Galeria galeria={c.galeria} />
        </Seccion>

        <Redes redes={c.redes} revision={revision} divisoria={div(4)} />
      </main>
      <Pie perfil={c.perfil} legal={c.legal} />
      <DatosEstructurados c={c} url={urlBase().toString()} />
      {/* Mejora progresiva del visor de la galería (ver public/visor.js). */}
      <script src="/visor.js" defer />
    </>
  );
}
