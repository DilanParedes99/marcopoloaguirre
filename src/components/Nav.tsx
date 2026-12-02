import { Contenedor } from "./Contenedor.tsx";

const ENLACES = [
  { href: "#biografia", texto: "Biografía", movil: true },
  { href: "#trayectoria", texto: "Trayectoria", movil: false },
  { href: "#acciones", texto: "Acciones", movil: true },
  { href: "#galeria", texto: "Galería", movil: false },
  { href: "#redes", texto: "Redes sociales", corto: "Redes", movil: true },
] as const;

/** `base`: "/" cuando el menú se usa fuera de la página principal (p. ej. la 404). */
export function Nav({ base = "" }: { base?: "" | "/" }) {
  return (
    <nav aria-label="Secciones" className="sup-blanco">
      <Contenedor className="flex min-h-14 items-center justify-between gap-4 md:min-h-20">
        <a href={`${base}#inicio`} className="-ml-1 flex min-h-11 items-center px-1 text-[22px] font-black text-guinda md:text-[28px]">
          {/* El nombre accesible empieza con el texto visible (WCAG 2.5.3): «MPA, Marco Polo Aguirre: inicio». */}
          MPA<span className="sr-only">, Marco Polo Aguirre: inicio</span>
        </a>
        <ul className="-mr-1.5 flex items-center gap-1 text-xs font-semibold md:gap-6 md:text-[15px] lg:gap-8">
          {ENLACES.map((e) => (
            <li key={e.href} className={e.movil ? "" : "hidden md:block"}>
              <a
                href={`${base}${e.href}`}
                className="flex min-h-11 items-center px-1.5 underline-offset-4 transition-colors duration-150 hover:text-guinda hover:underline"
              >
                {"corto" in e ? (
                  <>
                    <span className="md:hidden">{e.corto}</span>
                    <span className="hidden md:inline">{e.texto}</span>
                  </>
                ) : (
                  e.texto
                )}
              </a>
            </li>
          ))}
        </ul>
      </Contenedor>
    </nav>
  );
}
