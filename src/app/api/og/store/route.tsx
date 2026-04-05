import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const storeName = searchParams.get("name") ?? "Tienda";
  const description = searchParams.get("description");
  const logoUrl = searchParams.get("logo");
  const slug = searchParams.get("slug") ?? "";
  const initial = storeName.charAt(0).toUpperCase();

  return new ImageResponse(
    <div
      style={{
        width: 1200,
        height: 630,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "#fafafa",
        fontFamily: "sans-serif",
        position: "relative",
      }}
    >
      {/* Top — logo */}
      <div style={{ display: "flex", alignItems: "center" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 120,
            height: 120,
            borderRadius: 18,
            overflow: "hidden",
            background: logoUrl ? "#fff" : "#e4e4e7",
            flexShrink: 0,
          }}
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={storeName}
              width={120}
              height={120}
              style={{ objectFit: "cover" }}
            />
          ) : (
            <span style={{ fontSize: 32, fontWeight: 700, color: "#71717a" }}>
              {initial}
            </span>
          )}
        </div>
      </div>

      {/* Center — name + description */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <p
          style={{
            fontSize: 72,
            fontWeight: 700,
            color: "#09090b",
            margin: 0,
            lineHeight: 1,
            letterSpacing: -3,
          }}
        >
          {storeName}
        </p>
        {description && (
          <p
            style={{
              fontSize: 28,
              color: "#71717a",
              margin: 0,
              lineHeight: 1.4,
              letterSpacing: -0.5,
              maxWidth: 700,
            }}
          >
            {description.length > 90
              ? description.slice(0, 90) + "…"
              : description}
          </p>
        )}
      </div>

      {/* Bottom — branding */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <svg
            viewBox="0 0 1024 1024"
            width={50}
            height={50}
            style={{ display: "block" }}
          >
            <path
              d="M876.37,485.8c0-138.4-71.72-259.42-178.7-325.26l-182.77,293.25L334.41,160.08h-7.89c-103,63.1-173.47,177.19-178.89,308.78v33.91c8.57,200.96,168.32,361.15,364.18,361.15s364.56-169.27,364.56-378.11Z"
              fill="#09090b"
            />
          </svg>
        </div>
        <span style={{ fontSize: 18, color: "#a1a1aa", letterSpacing: -0.2 }}>
          martpos.app/s/{slug}
        </span>
      </div>

      {/* Bottom accent line */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 4,
          background:
            "linear-gradient(90deg, #18181b 0%, #52525b 50%, #18181b 100%)",
        }}
      />
    </div>,
    { width: 1200, height: 630 },
  );
}
