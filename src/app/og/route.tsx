/* eslint-disable @next/next/no-img-element */
import { siteConfig } from "@/lib/config";
import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const postTitle = searchParams.get("title") || siteConfig.description;

    // Asegúrate de que esta ruta sea válida (puedes mover la fuente a /public si hay problemas)
    const font = await fetch(
      new URL("../../assets/fonts/Inter-SemiBold.ttf", import.meta.url)
    ).then((res) => res.arrayBuffer());

    return new ImageResponse(
      (
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#fff",
            backgroundImage: `url(${siteConfig.url}/og.png)`,
            fontSize: 32,
            fontWeight: 600,
          }}
        >
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              top: "125px",
            }}
          >
            {/* Logo como imagen */}
            <img
              src={`${siteConfig.url}/logo.png`}
              width={64}
              height={64}
              alt="Logo"
              style={{
                marginBottom: "24px",
              }}
            />

            {/* Título */}
            <div
              style={{
                fontSize: "64px",
                fontWeight: 600,
                textAlign: "center",
                width: "80%",
                letterSpacing: "-0.05em",
              }}
            >
              {postTitle}
            </div>

            {/* Nombre del sitio */}
            <div
              style={{
                fontSize: "16px",
                fontWeight: 500,
                marginTop: "16px",
                color: "#808080",
              }}
            >
              {siteConfig.name}
            </div>
          </div>

          {/* Imagen de fondo o producto */}
          <img
            src={`${siteConfig.url}/dashboard.png`}
            width={900}
            alt="Preview"
            style={{
              position: "relative",
              bottom: -160,
              border: "4px solid lightgray",
              background: "lightgray",
              borderRadius: 20,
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
