import type { Contenido } from "../content/schema.ts";

export function Trayectoria({ items }: { items: Contenido["trayectoria"]["items"] }) {
  return (
    <ol className="grid gap-x-8 gap-y-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-12">
      {items.map((t, i) => (
        <li key={i} className="border-t border-white pt-4 lg:pt-5">
          <p className="text-xl leading-tight font-black tabular-nums lg:text-[32px]">
            {t.inicio}–{t.fin === "actual" ? "hoy" : t.fin}
          </p>
          <p className="mt-2 text-base leading-snug font-semibold">{t.cargo}</p>
          <p className="mt-1 text-sm lg:text-base">{t.partido}</p>
        </li>
      ))}
    </ol>
  );
}
