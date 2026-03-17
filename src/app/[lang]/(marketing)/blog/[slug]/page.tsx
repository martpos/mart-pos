/* eslint-disable prefer-const */
import CtaSection from "@/components/sections/cta";
import { Button } from "@/components/ui/button";
import { getPost } from "@/lib/content/blog";
import { siteConfig } from "@/lib/site-config/site-config-en";
import { Clock3Icon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Streamdown } from "streamdown";
import { CopyLinkButton } from "../_components/copy-link-button";

function getReadingTime(source: string) {
  const plainText = source.replace(/<[^>]+>/g, " ");
  const words = plainText.trim().split(/\s+/).filter(Boolean).length;

  return Math.max(1, Math.ceil(words / 220));
}

function formatPostDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{
    slug: string;
    lang: string;
  }>;
}): Promise<Metadata | undefined> {
  const allParams = await params;
  let post = await getPost(allParams.slug, allParams.lang);

  if (!post) {
    return;
  }

  let {
    title,
    publishedAt: publishedTime,
    summary: description,
  } = post.metadata;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime,
      url: `${siteConfig.url}/${allParams.lang}/blog/${post.slug}`,
    },
  };
}

export default async function Blog({
  params,
}: {
  params: Promise<{
    slug: string;
    lang: string;
  }>;
}) {
  const allParams = await params;
  let post = await getPost(allParams.slug, allParams.lang);

  if (!post) {
    notFound();
  }
  const readTime = getReadingTime(post.source);
  const postUrl = `${siteConfig.url}/${allParams.lang}/blog/${post.slug}`;

  return (
    <section id="blog">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.metadata.title,
            datePublished: post.metadata.publishedAt,
            dateModified: post.metadata.publishedAt,
            description: post.metadata.summary,
            url: `${siteConfig.url}/blog/${post.slug}`,
            author: {
              "@type": "Person",
              name: siteConfig.name,
            },
          }),
        }}
      />
      <div className="mx-auto my-12 w-full max-w-[800px] space-y-10 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <Button asChild className="px-0 text-muted-foreground" variant="link">
            <Link href={`/${allParams.lang}/blog`}>Blog</Link>
          </Button>
          <h1 className="max-w-3xl text-balance text-3xl font-semibold tracking-tight md:text-5xl">
            {post.metadata.title}
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground">
            <span>{post.metadata.author}</span>
          </div>
        </div>
        <div className="space-y-10">
          <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Clock3Icon className="size-4" />
                <span>{readTime} min read</span>
              </div>
              <CopyLinkButton url={postUrl} />
            </div>
            <time dateTime={post.metadata.publishedAt}>
              {formatPostDate(post.metadata.publishedAt)}
            </time>
          </div>
          <div className="[&_ol]:pl-6 [&_ul]:pl-6 [&_li]:pl-1 [&_hr]:hidden [&_p]:text-muted-foreground">
            <Streamdown>{post.source}</Streamdown>
          </div>
        </div>
      </div>
      <CtaSection />
    </section>
  );
}
