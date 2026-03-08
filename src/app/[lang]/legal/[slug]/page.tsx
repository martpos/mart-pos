/* eslint-disable prefer-const */
import CtaSection from "@/components/sections/cta";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { getLegal } from "@/lib/content/legal";
import { siteConfig } from "@/lib/site-config/site-config-en";
import { formatDate } from "@/lib/utils";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Streamdown } from "streamdown";

export async function generateMetadata({
  params,
}: {
  params: Promise<{
    slug: string;
    lang: string;
  }>;
}): Promise<Metadata | undefined> {
  const allParams = await params;
  let post = await getLegal(allParams.slug, allParams.lang);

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
      url: `${siteConfig.url}/blog/${post.slug}`,
      images: [
        {
          url: image,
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
  let post = await getLegal(allParams.slug, allParams.lang);

  if (!post) {
    notFound();
  }

  return (
    <section id="legal">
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
        <Streamdown>{post.source}</Streamdown>
      </div>
      <CtaSection />
    </section>
  );
}
