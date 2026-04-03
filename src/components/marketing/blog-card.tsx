"use client";

import { Post } from "@/lib/content/blog";
import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { useTheme } from "next-themes";
import { useCurrentLocale } from "next-i18n-router/client";
import i18nConfig from "@/i18n-config";
import { useEffect, useState } from "react";

export default function BlogCard({
  data,
  priority,
}: {
  data: Post;
  priority?: boolean;
}) {
  const { theme } = useTheme();
  const lang = useCurrentLocale(i18nConfig);
  const finalLang = lang?.replace("-CO", "") ?? "es";
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const imgTheme = mounted ? (theme ?? "dark") : "dark";

  return (
    <Link href={`/blog/${data.slug}`} className="block">
      <div className="bg-background h-full rounded-lg p-4 mb-4 border hover:shadow-sm transition-shadow duration-200">
        {data.image && (
          <div className="mb-5">
            <AspectRatio ratio={1200 / 600} className="bg-muted rounded-lg">
              <Image
                className="w-full h-auto rounded-lg border"
                src={`/blog/${data.slug}/${finalLang?.replaceAll("-CO", "")}/${imgTheme}.png`}
                width={1200}
                height={600}
                alt={data.title}
                priority={priority}
              />
            </AspectRatio>
          </div>
        )}
        {!data.image && <div className="bg-gray-200 h-45 mb-4 rounded" />}
        <p className="mb-2">
          <time
            dateTime={data.publishedAt}
            className="text-sm text-muted-foreground"
          >
            {formatDate(data.publishedAt)}
          </time>
        </p>
        <h3 className="text-xl font-semibold mb-2">{data.title}</h3>
        <p className="text-foreground mb-4">{data.summary}</p>
      </div>
    </Link>
  );
}
