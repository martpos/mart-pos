import { getBlogPosts } from "@/lib/blog";
import { MetadataRoute } from "next";
import { headers } from "next/headers";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const allPosts = await getBlogPosts();
  const headersList = headers();
  const domain = (await headersList).get("host") as string;
  const protocol = "https";
  const baseUrl = `${protocol}://${domain}`;
  const now = new Date();

  const basePages = [
    {
      url: `${baseUrl}/en`,
      lastModified: now,
    },
    {
      url: `${baseUrl}/es`,
      lastModified: now,
    },
  ];

  const blogPosts = allPosts.flatMap((post) => {
    const slug = post.slug;
    return [
      {
        url: `${baseUrl}/en/blog/${slug}`,
        lastModified: now,
      },
      {
        url: `${baseUrl}/es/blog/${slug}`,
        lastModified: now,
      },
    ];
  });

  return [...basePages, ...blogPosts];
}
