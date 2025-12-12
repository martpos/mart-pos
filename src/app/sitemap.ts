import { getBlogPosts } from "@/lib/blog";
import { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://martpos.app";
  const now = new Date();
  const postsEn = await getBlogPosts("en");
  const postsEs = await getBlogPosts("es");
  const postsEsCO = await getBlogPosts("es-CO");

  const basePages: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/en`, lastModified: now },
    { url: `${baseUrl}/es`, lastModified: now },
    { url: `${baseUrl}/es-CO`, lastModified: now },
  ];

  const legalPages = ["privacy-policy", "terms", "cookies"];

  const legalRoutes: MetadataRoute.Sitemap = [
    ...legalPages.flatMap((slug) => [
      { url: `${baseUrl}/en/legal/${slug}`, lastModified: now },
      { url: `${baseUrl}/es/legal/${slug}`, lastModified: now },
      { url: `${baseUrl}/es-CO/legal/${slug}`, lastModified: now },
    ]),
  ];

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

  return [...basePages, ...legalRoutes, ...blogRoutes];
}
