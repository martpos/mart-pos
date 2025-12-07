import { siteConfig } from "@/lib/site-config/site-config-en";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const postTitle = searchParams.get("title") || siteConfig.description;

    const font = await fetch(`${siteConfig.url}/fonts/Inter-SemiBold.ttf`).then(
      (res) => res.arrayBuffer()
    );

    return new ImageResponse(
      (
        <div
          style={{
            position: "relative", // importante para el fondo absoluto
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#fff",
            fontSize: 32,
            fontWeight: 600,
          }}
        >
          {/* Capa de fondo invertida */}
          <div
            style={{
              position: "absolute",
              inset: 0, // top:0, right:0, bottom:0, left:0
              width: 1200,
              height: 630,
              backgroundImage: `url(${siteConfig.url}/og.png)`,
              backgroundPosition: "center",
              zIndex: -1, // para que esté detrás del contenido
            }}
          />

          {/* Contenido encima (normal) */}
          <div
            style={{
              position: "relative", // para estar encima del fondo
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              top: "125px",
            }}
          >
            <div
              style={{
                fontSize: 64,
                fontWeight: 800,
                textAlign: "center",
                width: "80%",
                letterSpacing: "-0.05em",
              }}
            >
              {postTitle}
            </div>
          </div>

          <div
            style={{
              position: "relative",
              width: 1000,
              height: 450,
              backgroundImage: `url(${siteConfig.url}/pos/light/pos.png)`,
              backgroundSize: "contain",
              border: "2px solid lightgray",
              borderRadius: 20,
              bottom: -160,
              boxShadow: "0px 30px 60px rgba(0,0,0,0.25)",
            }}
          />
        </div>
      ),
      {
        width: 1200,
        height: 630,
        fonts: [
          {
            name: "Inter",
            data: font,
            style: "normal",
          },
        ],
      }
    );
  } catch (err) {
    console.error(err);
    return new Response("Failed to generate image", { status: 500 });
  }
}
