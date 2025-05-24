/* eslint-disable @next/next/no-img-element */
// app/opengraph-image.tsx
import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/config";

export const runtime = "edge";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpengraphImage() {
  const font = await fetch(
    new URL("../assets/fonts/Inter-SemiBold.ttf", import.meta.url)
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
          <img
            src={`${siteConfig.url}/logo.png`}
            width={64}
            height={64}
            alt="Logo"
            style={{
              marginBottom: "24px",
            }}
          />
          <div
            style={{
              fontSize: "64px",
              fontWeight: 600,
              textAlign: "center",
              width: "80%",
              letterSpacing: "-0.05em",
            }}
          >
            {siteConfig.description}
          </div>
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
      ...size,
      fonts: [
        {
          name: "Inter",
          data: font,
          style: "normal",
        },
      ],
    }
  );
}
