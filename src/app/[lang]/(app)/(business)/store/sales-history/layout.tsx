import { HeaderNavSalesHistory } from "./_components/header-nav-sales-history";
import RouteTranslationsProvider from "@/components/route-translations-provider";

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const namespaces = [
    "app-common",
    "app-business-nav",
    "app-store-sales-history",
    "app-store-access",
    "app-sandbox-banner",
  ];

  return (
    <RouteTranslationsProvider lang={lang} namespaces={namespaces}>
      <HeaderNavSalesHistory />
      {children}
    </RouteTranslationsProvider>
  );
}
