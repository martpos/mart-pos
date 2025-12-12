import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/en/", "/es/", "/es-CO/"],
        disallow: [
          "*/api*",
          "*/error*",
          "*/update-password*",
          "*/settings*",
          "*/pos*",
          "*/search-invoice*",
          "*/billing*",
          "*/stores*",
        ],
      },
    ],
    host: "https://martpos.app/",
    sitemap: "https://martpos.app/sitemap.xml",
  };
}
