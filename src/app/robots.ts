import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        disallow: [
          "/api/",
          "/error",
          "/auth/",
          "/update-password",
          "/settings",
          "/pos/",
          "/stores/",
          "/billing/",
          "/search-invoice",
        ],
      },
    ],

    host: "https://martpos.app",
    sitemap: "https://martpos.app/sitemap.xml",
  };
}
