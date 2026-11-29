import type { Contenido } from "../content/schema.ts";
import { Contenedor } from "./Contenedor.tsx";
import { fechaLarga } from "./fechas.ts";

export function Pie({ perfil, legal }: Pick<Contenido, "perfil" | "legal">) {
  const datos = [
    ["Responsable del sitio", legal.responsable],
    ["Fuente de pago", legal.fuentePago],
    ["Última actualización", fechaLarga(legal.aprobacion.fecha)],
  ] as const;
  return (
    <footer className="sup-azul">
      <Contenedor className="grid gap-8 py-12 text-sm leading-relaxed md:grid-cols-2 md:gap-16 lg:py-16">
        <p className="text-xl leading-tight font-black uppercase lg:text-[28px]">
          {perfil.nombre} {perfil.apellidos}
        </p>
        <div className="space-y-5">
          <dl className="space-y-1">
            {datos.map(([k, v]) => (
              <div key={k}>
                <dt className="inline font-semibold">{k}: </dt>
                <dd className="inline">{v}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h2 className="font-semibold">Aviso legal</h2>
            <p className="mt-1 max-w-[65ch]">{legal.avisoLegal}</p>
          </div>
        </div>
      </Contenedor>
    </footer>
  );
}
