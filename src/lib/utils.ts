/* eslint-disable prefer-const */
import { type ClassValue, clsx } from "clsx";
import { Metadata } from "next";
import { twMerge } from "tailwind-merge";
import { getSiteConfig } from "./site-config/get-site-config";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function absoluteUrl(path: string, lang: string): string {
  const siteConfig = getSiteConfig(lang);
  return `${siteConfig.url}${path}`;
}

// Helper para convertir locales Next.js → OpenGraph
export function getOpenGraphLocale(lang: string) {
  if (lang === "es-CO") return "es_CO";
  if (lang === "es") return "es_ES";
  if (lang === "pt") return "pt_BR";
  return "en_US";
}

export function constructMetadata({
  title,
  description,
  image = absoluteUrl("/og", "en"),
  lang = "en",
  ...props
}: {
  title: string;
  description?: string;
  image?: string;
  lang?: string;
  path?: string;
  [key: string]: Metadata[keyof Metadata];
}): Metadata {
  const siteConfig = getSiteConfig(lang);
  const baseUrl = siteConfig.url;
  const fullUrl = `${baseUrl}/${lang}`;

  return {
    title,
    description,
    keywords: siteConfig.keywords,
    alternates: {
      canonical: `${baseUrl}/en`,
      languages: {
        en: `${baseUrl}/en`,
        es: `${baseUrl}/es`,
        "es-CO": `${baseUrl}/es-CO`,
        pt: `${baseUrl}/pt`,
      },
    },
    openGraph: {
      title,
      description,
      url: fullUrl,
      siteName: siteConfig.name,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      type: "website",
      locale: getOpenGraphLocale(lang),
    },
    icons: "/favicon.ico",
    metadataBase: new URL(baseUrl),
    authors: [
      {
        name: siteConfig.name,
        url: baseUrl,
      },
    ],
    ...props,
  };
}

export function formatDate(date: string) {
  let currentDate = new Date().getTime();
  if (!date.includes("T")) {
    date = `${date}T00:00:00`;
  }
  let targetDate = new Date(date).getTime();
  let timeDifference = Math.abs(currentDate - targetDate);
  let daysAgo = Math.floor(timeDifference / (1000 * 60 * 60 * 24));

  let fullDate = new Date(date).toLocaleString("en-us", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  if (daysAgo < 1) {
    return "Today";
  } else if (daysAgo < 7) {
    return `${fullDate} (${daysAgo}d ago)`;
  } else if (daysAgo < 30) {
    const weeksAgo = Math.floor(daysAgo / 7);
    return `${fullDate} (${weeksAgo}w ago)`;
  } else if (daysAgo < 365) {
    const monthsAgo = Math.floor(daysAgo / 30);
    return `${fullDate} (${monthsAgo}mo ago)`;
  } else {
    const yearsAgo = Math.floor(daysAgo / 365);
    return `${fullDate} (${yearsAgo}y ago)`;
  }
}
