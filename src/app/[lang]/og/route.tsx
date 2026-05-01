import { siteConfig } from "@/lib/site-config/site-config-en";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

function BrandOgLayout({ title }: { title: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        background: "#000000",
        color: "#ffffff",
        padding: "72px",
        fontFamily: "Inter",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${siteConfig.url}/logo-light.svg`}
            alt="Mart POS logo"
            width={52}
            height={52}
            style={{ display: "block" }}
          />

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${siteConfig.url}/mart-pos-logotipo-light.svg`}
            alt="Mart POS"
            width={210}
            height={40}
            style={{ display: "block" }}
          />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: 980,
            gap: 22,
          }}
        >
          <div
            style={{
              fontSize: 77,
              lineHeight: 1,
              fontWeight: 600,
            }}
          >
            {title}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              fontSize: 20,
              color: "rgba(255,255,255,0.62)",
              letterSpacing: "-0.02em",
            }}
          >
            martpos.app
          </div>
        </div>
      </div>
    </div>
  );
}

function LogoOgLayout() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#000000",
        overflow: "hidden",
        fontFamily: "Inter",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${siteConfig.url}/logo-light.svg`}
          alt="Mart POS logo"
          width={104}
          height={104}
          style={{ display: "block" }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${siteConfig.url}/mart-pos-logotipo-light.svg`}
          alt="Mart POS"
          width={340}
          height={64}
          style={{ display: "block" }}
        />
      </div>
    </div>
  );
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const postTitle = searchParams.get("title") || siteConfig.description;
    const variant = searchParams.get("variant") || "default";

    const font = await fetch(`${siteConfig.url}/fonts/Inter-SemiBold.ttf`).then(
      (res) => res.arrayBuffer(),
    );

    return new ImageResponse(
      variant === "logo" ? (
        <LogoOgLayout />
      ) : (
        <BrandOgLayout title={postTitle} />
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
      },
    );
  } catch (err) {
    console.error(err);
    return new Response("Failed to generate image", { status: 500 });
  }
}
