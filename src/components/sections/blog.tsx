import BlogCard from "@/components/marketing/blog-card";
import Section from "@/components/marketing/section";
import initTranslations from "@/i18n";
import { getBlogPosts } from "@/lib/content/blog";

export default async function BlogSection({ lang }: { lang: string }) {
  const { t } = await initTranslations(lang, ["landing"]);
  const allPosts = await getBlogPosts(lang);

  const articles = await Promise.all(
    allPosts.sort((a: any, b: any) =>
      b.publishedAt.localeCompare(a.publishedAt)
    )
  );

  return (
    <Section title={t("blog.title")} subtitle={t("blog.subtitle")}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {articles.map((data: any, idx) => (
          <BlogCard key={data.slug} data={data} priority={idx <= 1} />
        ))}
      </div>
    </Section>
  );
}
