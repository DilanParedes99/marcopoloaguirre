import { ImageResponse } from "next/og";
import { contenido } from "../content/load.ts";
import { BLANCO, fuentesOg, GUINDA } from "./marca.ts";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Marco Polo Aguirre Chávez";

export default async function Imagen() {
  const { contenido: c } = contenido();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          background: GUINDA,
          color: BLANCO,
          fontFamily: "Montserrat",
        }}
      >
        {c.perfil.nombre.split(/\s+/).map((l) => (
          <div key={l} style={{ fontSize: 150, fontWeight: 900, lineHeight: 0.9, textTransform: "uppercase" }}>
            {l}
          </div>
        ))}
        <div style={{ marginTop: 32, fontSize: 52, fontWeight: 700 }}>{c.perfil.apellidos}</div>
        <div style={{ marginTop: 12, fontSize: 30, fontWeight: 400 }}>{c.perfil.cargo}</div>
      </div>
    ),
    { ...size, fonts: await fuentesOg() },
  );
}
