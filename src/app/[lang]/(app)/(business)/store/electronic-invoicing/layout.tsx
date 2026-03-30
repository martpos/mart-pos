import { HeaderNavElectronicInvoicing } from "./_components/header-nav-electronic-invoicing";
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
    "app-store-electronic-invoicing",
    "app-sandbox-banner",
  ];

  return (
    <RouteTranslationsProvider lang={lang} namespaces={namespaces}>
      <HeaderNavElectronicInvoicing />
      {children}
    </RouteTranslationsProvider>
  );
}
