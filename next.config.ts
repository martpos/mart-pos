import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {},
  images: {
    remotePatterns: [{ hostname: "localhost" }, { hostname: "randomuser.me" }],
    qualities: [50, 75, 100],
  },
  pageExtensions: ["ts", "tsx", "mdx"],
  reactCompiler: true,
};

export default nextConfig;
