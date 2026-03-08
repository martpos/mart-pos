import initTranslations from "@/i18n";
import { getSiteConfig } from "@/lib/site-config/get-site-config";
import {
  absoluteUrl,
  constructMetadata,
  getOpenGraphLocale,
} from "@/lib/utils";
import { IconLoader } from "@tabler/icons-react";
import { Metadata } from "next";
import { Suspense } from "react";
type Props = {
  params: Promise<{ lang: "en" | "es" }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;

  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["metadata"]);

  const baseUrl = siteConfig.url;
  const fullUrl = `${baseUrl}/${lang}`;

  const metadata = constructMetadata({
    title: t("signup.title"),
    description: t("signup.description"),
    image: absoluteUrl(`/${lang}/og?title=${t("signup.title")}`, lang),
    lang,
  });

  return {
    ...metadata,

    icons: "/favicon.ico",
    openGraph: {
      title: t("signup.ogTitle"),
      description: t("signup.ogDescription"),
      url: fullUrl,
      siteName: "Mart POS",
      images: [
        {
          url: absoluteUrl(`/${lang}/og?title=${t("signup.ogTitle")}`, lang),
          width: 1200,
          height: 630,
          alt: "Mart POS - Dashboard view",
        },
      ],
      locale: getOpenGraphLocale(lang),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("signup.twitterTitle"),
      description: t("signup.twitterDescription"),
      images: [
        absoluteUrl(`/${lang}/og?title=${t("signup.twitterTitle")}`, lang),
      ],
    },
  };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="w-full h-screen flex items-center justify-center">
          <IconLoader className="text-muted-foreground animate-spin h-5 w-5"></IconLoader>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
