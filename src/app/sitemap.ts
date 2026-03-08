import { getBlogPosts } from "@/lib/content/blog";
import { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://martpos.app";
  const now = new Date();

  const postsEn = await getBlogPosts("en");
  const postsEs = await getBlogPosts("es");
  const postsEsCO = await getBlogPosts("es-CO");

  /* =========================
     HOME
  ========================= */
  const basePages: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/en`, lastModified: now },
    { url: `${baseUrl}/es`, lastModified: now },
    { url: `${baseUrl}/es-CO`, lastModified: now },
  ];

  /* =========================
     GLOBAL PAGES (ALL LANGS)
  ========================= */
  const globalSlugs = [
    "pricing",
    "pricing/monthly",
    "pricing/yearly",
    "pricing/compare",
    "mpos-core",
    "login",
  ];

  const globalRoutes: MetadataRoute.Sitemap = globalSlugs.flatMap((slug) => [
    { url: `${baseUrl}/en/${slug}`, lastModified: now },
    { url: `${baseUrl}/es/${slug}`, lastModified: now },
    { url: `${baseUrl}/es-CO/${slug}`, lastModified: now },
  ]);

  /* =========================
     COLOMBIA-ONLY PAGES
  ========================= */
  const colombiaRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/es-CO/facturacion-electronica-dian`,
      lastModified: now,
    },
  ];

  /* =========================
     LEGAL (ALL LANGS)
  ========================= */
  const legalSlugs = ["privacy-policy", "terms", "cookies"];

  const legalRoutes: MetadataRoute.Sitemap = legalSlugs.flatMap((slug) => [
    { url: `${baseUrl}/en/legal/${slug}`, lastModified: now },
    { url: `${baseUrl}/es/legal/${slug}`, lastModified: now },
    { url: `${baseUrl}/es-CO/legal/${slug}`, lastModified: now },
  ]);

  /* =========================
     BLOG (ONLY WHERE EXISTS)
  ========================= */
  const blogRoutes: MetadataRoute.Sitemap = [
    ...postsEn.map((p: any) => ({
      url: `${baseUrl}/en/blog/${p.slug}`,
      lastModified: now,
    })),
    ...postsEs.map((p: any) => ({
      url: `${baseUrl}/es/blog/${p.slug}`,
      lastModified: now,
    })),
    ...postsEsCO.map((p: any) => ({
      url: `${baseUrl}/es-CO/blog/${p.slug}`,
      lastModified: now,
    })),
  ];

  return [
    ...basePages,
    ...globalRoutes,
    ...colombiaRoutes,
    ...legalRoutes,
    ...blogRoutes,
  ];
}
