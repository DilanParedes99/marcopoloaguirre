import type { Contenido } from "../content/schema.ts";
import { PorVerificar } from "./PorVerificar.tsx";

export function Trayectoria({ items, revision }: { items: Contenido["trayectoria"]["items"]; revision: boolean }) {
  return (
    <ol className="grid gap-x-8 gap-y-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-12">
      {items.map((t, i) => (
        <li key={i} className="revelar border-t border-(--sup-texto) pt-4 lg:pt-5">
          <p className="text-xl leading-tight font-black tabular-nums lg:text-[32px]">
            {t.inicio}–{t.fin === "actual" ? "hoy" : t.fin}
            <PorVerificar visible={revision && !t.verificado} />
          </p>
          <p className="mt-2 text-base leading-snug font-semibold">{t.cargo}</p>
          <p className="mt-1 text-sm lg:text-base">{t.partido}</p>
          {t.nota && <p className="mt-2 text-sm leading-snug">{t.nota}</p>}
        </li>
      ))}
    </ol>
  );
}
