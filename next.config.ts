import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {},
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  images: {
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "54321" },
      { protocol: "http", hostname: "127.0.0.1", port: "54321" },
      { protocol: "https", hostname: "vsbmwqvfjikwjcrcmvab.supabase.co" },
      { protocol: "https", hostname: "randomuser.me" },
    ],
    qualities: [50, 75, 100],
  },
  pageExtensions: ["ts", "tsx", "mdx"],
};

export default nextConfig;
