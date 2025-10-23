import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/pos",
        "/api",
        "/error",
        "/update-password",
        "/password_reset",
      ],
    },
    sitemap: "https://martpos.app/sitemap.xml",
  };
}
