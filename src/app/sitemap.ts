import { getBlogPosts } from "@/lib/blog";
import { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://martpos.app";
  const now = new Date();

  // BLOG (puede no existir en todos los idiomas)
  const postsEn = await getBlogPosts("en");
  const postsEs = await getBlogPosts("es");
  const postsEsCO = await getBlogPosts("es-CO");

  /* =========================
     BASE PAGES
  ========================= */
  const basePages: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/en`, lastModified: now },
    { url: `${baseUrl}/es`, lastModified: now },
    { url: `${baseUrl}/es-CO`, lastModified: now },
    {
      url: `${baseUrl}/es-CO/facturacion-electronica-dian`,
      lastModified: now,
    },
  ];

  /* =========================
     PRICING + MARKETING
  ========================= */
  const marketingSlugs = [
    "pricing",
    "pricing/monthly",
    "pricing/yearly",
    "pricing/compare",
    "mpos-core",
  ];

  const marketingRoutes: MetadataRoute.Sitemap = marketingSlugs.flatMap(
    (slug) => [
      { url: `${baseUrl}/en/${slug}`, lastModified: now },
      { url: `${baseUrl}/es/${slug}`, lastModified: now },
      { url: `${baseUrl}/es-CO/${slug}`, lastModified: now },
    ]
  );

  /* =========================
     LEGAL
  ========================= */
  const legalSlugs = ["privacy-policy", "terms", "cookies"];

  const legalRoutes: MetadataRoute.Sitemap = legalSlugs.flatMap((slug) => [
    { url: `${baseUrl}/en/legal/${slug}`, lastModified: now },
    { url: `${baseUrl}/es/legal/${slug}`, lastModified: now },
    { url: `${baseUrl}/es-CO/legal/${slug}`, lastModified: now },
  ]);

  /* =========================
     AUTH (noindex pages)
  ========================= */
  const authSlugs = ["login"];

  const authRoutes: MetadataRoute.Sitemap = authSlugs.flatMap((slug) => [
    { url: `${baseUrl}/en/${slug}`, lastModified: now },
    { url: `${baseUrl}/es/${slug}`, lastModified: now },
    { url: `${baseUrl}/es-CO/${slug}`, lastModified: now },
  ]);

  /* =========================
     BLOG
  ========================= */
  const blogRoutes: MetadataRoute.Sitemap = [
    ...postsEn.map((post) => ({
      url: `${baseUrl}/en/blog/${post.slug}`,
      lastModified: now,
    })),
    ...postsEs.map((post) => ({
      url: `${baseUrl}/es/blog/${post.slug}`,
      lastModified: now,
    })),
    ...postsEsCO.map((post) => ({
      url: `${baseUrl}/es-CO/blog/${post.slug}`,
      lastModified: now,
    })),
  ];

  return [
    ...basePages,
    ...marketingRoutes,
    ...legalRoutes,
    ...authRoutes,
    ...blogRoutes,
  ];
}
