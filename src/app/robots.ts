import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/en/", "/es/"],
        disallow: [
          "/en/api",
          "/es/api",
          "/en/error",
          "/es/error",
          "/en/update-password",
          "/es/update-password",
          "/en/settings",
          "/es/settings",
          "/en/pos",
          "/es/pos",
          "/en/search-invoice",
          "/es/search-invoice",
          "/en/billing",
          "/es/billing",
          "/en/stores",
          "/es/stores",
        ],
      },
    ],
    host: "https://martpos.app/",
    sitemap: "https://martpos.app/sitemap.xml",
  };
}
