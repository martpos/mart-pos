import { getBlogPosts } from "@/lib/blog";
import { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL!;
  const now = new Date();

  const postsEn = await getBlogPosts("en");
  const postsEs = await getBlogPosts("es");

  const basePages = [
    { url: `${baseUrl}/en`, lastModified: now },
    { url: `${baseUrl}/es`, lastModified: now },
  ];

  const blogPosts = [
    ...postsEn.map((post) => ({
      url: `${baseUrl}/en/blog/${post.slug}`,
      lastModified: now,
    })),
    ...postsEs.map((post) => ({
      url: `${baseUrl}/es/blog/${post.slug}`,
      lastModified: now,
    })),
  ];

  return [...basePages, ...blogPosts];
}
