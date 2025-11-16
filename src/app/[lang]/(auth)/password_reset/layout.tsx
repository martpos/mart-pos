import initTranslations from "@/i18n";
import { getSiteConfig } from "@/lib/get-site-config";
import { absoluteUrl, constructMetadata } from "@/lib/utils";
import { Metadata } from "next";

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
    title: t("reset_password.title"),
    description: t("reset_password.description"),
    image: absoluteUrl(`/${lang}/og?title=${t("reset_password.title")}`, lang),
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
      title: t("reset_password.ogTitle"),
      description: t("reset_password.ogDescription"),
      url: fullUrl,
      siteName: "Mart POS",
      images: [
        {
          url: absoluteUrl(
            `/${lang}/og?title=${t("reset_password.ogTitle")}`,
            lang
          ),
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
      title: t("reset_password.twitterTitle"),
      description: t("reset_password.twitterDescription"),
      images: [
        absoluteUrl(
          `/${lang}/og?title=${t("reset_password.twitterTitle")}`,
          lang
        ),
      ],
    },
  };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
