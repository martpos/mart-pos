/* eslint-disable @next/next/no-img-element */
import { siteConfig } from "@/lib/site-config/site-config-en";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "edge";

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
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#fff",
            backgroundImage: `url(${siteConfig.url}/og.png)`,
            backgroundSize: "cover",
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
            <div
              style={{
                fontSize: 64,
                fontWeight: 600,
                textAlign: "center",
                width: "80%",
                letterSpacing: "-0.05em",
              }}
            >
              {postTitle}
            </div>

            <div
              style={{
                fontSize: 16,
                fontWeight: 500,
                marginTop: 16,
                color: "#808080",
              }}
            >
              {siteConfig.name}
            </div>
          </div>

          <div
            style={{
              width: 900,
              height: 450,
              backgroundImage: `url(${siteConfig.url}/pos/light/pos.png)`,
              backgroundSize: "cover",
              border: "4px solid lightgray",
              borderRadius: 20,
              position: "relative",
              bottom: -160,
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