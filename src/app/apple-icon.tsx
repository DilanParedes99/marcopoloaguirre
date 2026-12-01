import { ImageResponse } from "next/og";
import { BLANCO, fuentesOg, GUINDA } from "./marca.ts";

export const dynamic = "force-static";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function IconoApple() {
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
          fontFamily: "Montserrat",
          fontWeight: 900,
          fontSize: 64,
        }}
      >
        MPA
      </div>
    ),
    { ...size, fonts: await fuentesOg() },
  );
}
