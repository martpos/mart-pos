import initTranslations from "@/i18n";
import { getSiteConfig } from "@/lib/get-site-config";
import { absoluteUrl, constructMetadata } from "@/lib/utils";
import { Loader } from "lucide-react";
import { Metadata } from "next";
import { Suspense } from "react";
type Props = {
  params: Promise<{ lang: "en" | "es" }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const isEs = lang === "es";
  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["metadata"]);

  const baseUrl = siteConfig.url;
  const fullUrl = isEs ? `${baseUrl}/es` : `${baseUrl}/en`;

  const metadata = constructMetadata({
    title: t("signup.title"),
    description: t("signup.description"),
    image: absoluteUrl(`/${lang}/og?title=${t("signup.title")}`, lang),
    lang,
  });

  return {
    ...metadata,
    alternates: {
      canonical: `${baseUrl}/en`,
      languages: {
        en: `${baseUrl}/es`,
        es: `${baseUrl}/es`,
      },
    },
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
      locale: isEs ? "es_ES" : "en_US",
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
          <Loader className="text-muted-foreground animate-spin h-5 w-5"></Loader>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
