import RouteTranslationsProvider from "@/components/route-translations-provider";
import { getPublicStoreBySlug } from "@/features/stores/queries/get-public-store";
import { Metadata } from "next";

function buildOgUrl(params: {
  slug: string;
  name: string;
  description: string;
  logo: string | null;
}) {
  const base = `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/api/og/store`;
  const qs = new URLSearchParams({
    slug: params.slug,
    name: params.name,
    description: params.description,
  });
  if (params.logo) qs.set("logo", params.logo);
  return `${base}?${qs.toString()}`;
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const store = await getPublicStoreBySlug(slug);
  if (!store) return {};

  const name = `${store.store_name} | MartPOS`;
  const description =
    store.description ?? `Descubre los productos de ${name} en MartPOS.`;
  const url = `https://martpos.app/es/s/${slug}`;

  return {
    title: { absolute: name },
    description,
    openGraph: {
      title: name,
      description,
      url,
      type: "website",
      siteName: "MartPOS",
      images: [
        {
          url: buildOgUrl({ slug, name, description, logo: store.logo_url }),
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: { card: "summary_large_image", title: name, description },
  };
}
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const namespaces = ["app-public-store"];

  return (
    <RouteTranslationsProvider lang={lang} namespaces={namespaces}>
      {children}
    </RouteTranslationsProvider>
  );
}
