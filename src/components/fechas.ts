import { PENDIENTE } from "../content/schema.ts";

const formato = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "2026-10-14" → "14 de octubre de 2026". PENDIENTE se muestra tal cual. */
export function fechaLarga(iso: string): string {
  return iso === PENDIENTE ? iso : formato.format(new Date(`${iso}T00:00:00Z`));
}
