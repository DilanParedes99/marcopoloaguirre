import { ImageResponse } from "next/og";
import { BLANCO, fuentesOg, GUINDA } from "./marca.ts";

export const dynamic = "force-static";
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icono() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: GUINDA,
          color: BLANCO,
          borderRadius: 12,
          fontFamily: "Montserrat",
          fontWeight: 900,
          fontSize: 22,
          letterSpacing: -0.5,
        }}
      >
        MPA
      </div>
    ),
    { ...size, fonts: await fuentesOg() },
  );
}
