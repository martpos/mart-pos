"use client";

import { useTheme } from "next-themes";
import Image from "next/image";
import { useEffect, useState } from "react";

export function ThemeAwareImage({
  slug,
  lang,
  alt,
}: {
  slug: string;
  lang: string;
  alt: string;
}) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const finalTheme = mounted ? (theme ?? "dark") : "dark";

  return (
    <Image
      width={1200}
      height={600}
      src={`/blog/${slug}/${lang}/${finalTheme}.png`}
      alt={alt}
      className="w-full h-auto rounded-lg border shadow-md"
    />
  );
}
