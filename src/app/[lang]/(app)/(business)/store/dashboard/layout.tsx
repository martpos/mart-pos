import RouteTranslationsProvider from "@/components/route-translations-provider";

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const namespaces = ["app-common", "app-store-dashboard", "app-business-nav"];

  return (
    <RouteTranslationsProvider lang={lang} namespaces={namespaces}>
      {children}
    </RouteTranslationsProvider>
  );
}
