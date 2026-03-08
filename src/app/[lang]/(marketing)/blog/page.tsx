import BlogCard from "@/components/blog-card";
import { getBlogPosts } from "@/lib/content/blog";
import { siteConfig } from "@/lib/site-config/site-config-en";
import { notFound } from "next/navigation";

export default async function Blog({
  params,
}: {
  params: Promise<{
    lang: string;
  }>;
}) {
  const { lang } = await params;
  const allPosts = await getBlogPosts(lang);

  if (!allPosts) {
    return notFound();
  }

  const articles = await Promise.all(
    allPosts.sort((a: any, b: any) =>
      b.publishedAt.localeCompare(a.publishedAt)
    )
  );

  return (
    <>
      <div className="mx-auto w-full max-w-screen-xl px-2.5 lg:px-20 mt-24">
        <div className="text-center py-16">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
            Artículos
          </h1>
          <p className="mt-4 text-xl text-muted-foreground">
            Últimas noticias y actualizaciones de {siteConfig.name}
          </p>
        </div>
      </div>

      <div className="min-h-[50vh] bg-sidebar">
        <div className="mx-auto grid w-full max-w-screen-xl grid-cols-1 gap-8 px-2.5 py-10 lg:px-20 lg:grid-cols-3">
          {articles.map((data: any, idx: any) => (
            <BlogCard key={data.slug} data={data} priority={idx <= 1} />
          ))}
        </div>
      </div>
    </>
  );
}
