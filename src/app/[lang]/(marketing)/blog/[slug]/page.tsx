/* eslint-disable prefer-const */
import Author from "@/components/blog-author";
import CtaSection from "@/components/sections/cta";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { getPost } from "@/lib/content/blog";
import { siteConfig } from "@/lib/site-config/site-config-en";
import { formatDate } from "@/lib/utils";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Streamdown } from "streamdown";
import { ThemeAwareImage } from "../_components/theme-aware-image";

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
    image,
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
      images: [
        {
          url: `/blog/${post.slug}/${allParams.lang.replaceAll("-CO", "")}/dark.png`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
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
            image: post.metadata.image
              ? `${siteConfig.url}${post.metadata.image}`
              : `${siteConfig.url}/blog/${post.slug}/opengraph-image`,
            url: `${siteConfig.url}/blog/${post.slug}`,
            author: {
              "@type": "Person",
              name: siteConfig.name,
            },
          }),
        }}
      />
      <div className="mx-auto w-full max-w-[800px] px-4 sm:px-6 lg:px-8 space-y-4 my-12">
        <Suspense
          fallback={
            <div className="mb-8 w-full h-64 bg-gray-200 animate-pulse rounded-lg"></div>
          }
        >
          {post.metadata.image && (
            <div className="mb-8">
              <AspectRatio ratio={1200 / 600} className="bg-muted rounded-lg">
                <ThemeAwareImage
                  slug={post.slug}
                  lang={allParams.lang.replaceAll("-CO", "")}
                  alt={post.metadata.title}
                />
              </AspectRatio>
            </div>
          )}
        </Suspense>
        <div className="flex flex-col">
          <h1 className="title font-medium text-3xl tracking-tighter">
            {post.metadata.title}
          </h1>
        </div>
        <div className="flex justify-between items-center text-sm">
          <Suspense fallback={<p className="h-5" />}>
            <div className="flex items-center space-x-2">
              <time
                dateTime={post.metadata.publishedAt}
                className="text-sm text-neutral-500"
              >
                {formatDate(post.metadata.publishedAt)}
              </time>
            </div>
          </Suspense>
        </div>
        <div className="flex items-center space-x-2">
          <Author
            twitterUsername={post.metadata.author}
            name={post.metadata.author}
            image={"/author.jpg"}
          />
        </div>
        <Streamdown>{post.source}</Streamdown>
      </div>
      <CtaSection />
    </section>
  );
}
