import Footer from "@/components/sections/footer";
import Header from "@/components/sections/header";
import initTranslations from "@/i18n";
import { getSiteConfig } from "@/lib/get-site-config";
import { absoluteUrl, constructMetadata } from "@/lib/utils";
import { Metadata } from "next";

interface Props {
  children: React.ReactNode;
  params: Promise<{ lang: "en" | "es" }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const isEs = lang === "es";
  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["metadata"]);

  const baseUrl = siteConfig.url;
  const fullUrl = isEs ? `${baseUrl}/es` : `${baseUrl}/en`;

  const metadata = constructMetadata({
    title: t("mpcore.title"),
    description: t("mpcore.description"),
    image: absoluteUrl(`/${lang}/og?title=${t("mpcore.title")}`, lang),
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
      title: t("mpcore.ogTitle"),
      description: t("mpcore.ogDescription"),
      url: fullUrl,
      siteName: "Mart POS",
      images: [
        {
          url: absoluteUrl(`/${lang}/og?title=${t("mpcore.ogTitle")}`, lang),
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
      title: t("mpcore.twitterTitle"),
      description: t("mpcore.twitterDescription"),
      images: [
        absoluteUrl(`/${lang}/og?title=${t("mpcore.twitterTitle")}`, lang),
      ],
    },
  };
}

export default async function Layout({ children, params }: Props) {
  const { lang } = await params;

  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer lang={lang} />
    </>
  );
}
