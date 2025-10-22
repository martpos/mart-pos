import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [{ hostname: "localhost" }, { hostname: "randomuser.me" }],
  },
  pageExtensions: ["ts", "tsx", "mdx"],
  i18n: {
    locales: ["en", "es"],
    defaultLocale: "en",
  },
};

export default nextConfig;
