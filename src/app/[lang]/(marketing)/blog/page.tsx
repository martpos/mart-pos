import Link from "next/link";

import { getBlogPosts } from "@/lib/content/blog";
import initTranslations from "@/i18n";
import { cn } from "@/lib/utils";

type BlogPostListItem = Awaited<ReturnType<typeof getBlogPosts>>[number] & {
  source?: string;
};

function isBlogPost(
  article: Awaited<ReturnType<typeof getBlogPosts>>[number],
): article is NonNullable<Awaited<ReturnType<typeof getBlogPosts>>[number]> {
  return article !== null;
}

function getReadingTime(source: string | undefined) {
  const plainText = (source ?? "").replace(/<[^>]+>/g, " ");
  const words = plainText.trim().split(/\s+/).filter(Boolean).length;

  return Math.max(1, Math.ceil(words / 220));
}

function formatBlogDate(date: string, lang: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function Blog({
  params,
}: {
  params: Promise<{
    lang: string;
  }>;
}) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["blog"]);
  const articles = (await getBlogPosts(lang))
    .filter(isBlogPost)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return (
    <div className="mx-auto w-full pb-20 max-w-5xl">
      <div className="flex flex-col items-center justify-center text-center">
        <div className="flex w-full max-w-xl flex-col items-center justify-center space-y-2 px-4 py-10 md:py-12">
          <h1 className="text-2xl font-semibold tracking-wide md:text-4xl">
            {t("listing.title")}
          </h1>
          <p className="text-balance text-sm text-muted-foreground md:text-base">
            {t("listing.description")}
          </p>
        </div>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => {
          const readTime = getReadingTime(article.source);

          return (
            <Link
              key={article.slug}
              href={`/${lang}/blog/${article.slug}`}
              className={cn(
                "group flex min-h-60 flex-col justify-between gap-10 rounded-md border border-transparent p-4 transition-colors hover:border-border hover:bg-muted/35 active:bg-muted",
              )}
            >
              <div className="space-y-4">
                <div className="flex justify-between flex-wrap items-center gap-2 text-[11px] text-muted-foreground sm:text-xs">
                  <div>{article.category}</div>
                  <p>{formatBlogDate(article.publishedAt, lang)}</p>
                </div>
                <div className="space-y-2">
                  <h2 className="line-clamp-2 text-lg text-balance font-semibold leading-snug tracking-tight">
                    {article.title}
                  </h2>
                  <p className="line-clamp-4 max-w-[30ch] text-sm text-muted-foreground transition-colors group-hover:text-foreground/80">
                    {article.summary}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground sm:text-xs">
                  <p>
                    {t("meta.by")} {article.author}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}

        {articles.length === 0 ? (
          <div className="col-span-full px-1 py-10 text-sm text-muted-foreground">
            {t("listing.empty")}
          </div>
        ) : null}
      </div>
    </div>
  );
}
