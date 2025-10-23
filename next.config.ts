import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ hostname: "localhost" }, { hostname: "randomuser.me" }],
  },
  pageExtensions: ["ts", "tsx", "mdx"],
};

export default nextConfig;
