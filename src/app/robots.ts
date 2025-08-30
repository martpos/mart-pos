import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/pos", "/api", "/cash-register", "/inventory"],
    },
    sitemap: "https://martpos.app/sitemap.xml",
  };
}
