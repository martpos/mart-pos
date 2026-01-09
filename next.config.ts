import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {},
  images: {
    remotePatterns: [
      { hostname: "localhost" },
      { hostname: "vsbmwqvfjikwjcrcmvab.supabase.co" },
      { hostname: "randomuser.me" },
    ],
    qualities: [50, 75, 100],
  },
  pageExtensions: ["ts", "tsx", "mdx"],
};

export default nextConfig;
