import Footer from "@/components/sections/footer";
import Header from "@/components/sections/header";
import { TranslationsProvider } from "@/components/translation-provider";
import initTranslations from "@/i18n";
import { getSiteConfig } from "@/lib/site-config/get-site-config";
import {
  absoluteUrl,
  constructMetadata,
  getOpenGraphLocale,
} from "@/lib/utils";
import { Metadata } from "next";

interface Props {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;

  const siteConfig = getSiteConfig(lang);
  const { t } = await initTranslations(lang, ["metadata"]);

  const baseUrl = siteConfig.url;
  const fullUrl = `${baseUrl}/${lang}`;

  const metadata = constructMetadata({
    title: t("mpcore.title"),
    description: t("mpcore.description"),
    image: absoluteUrl(`/${lang}/og?title=${t("mpcore.title")}`, lang),
    lang,
  });

  return {
    ...metadata,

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
      locale: getOpenGraphLocale(lang),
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
  const namespaces = ["landing", "settings", "mp-core-page"];
  const { resources } = await initTranslations(lang, namespaces);

  return (
    <TranslationsProvider
      namespaces={namespaces}
      locale={lang}
      resources={resources}
    >
      <Header />
      <main>{children}</main>
      <Footer lang={lang} />
    </TranslationsProvider>
  );
}
