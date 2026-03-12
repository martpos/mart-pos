import RouteTranslationsProvider from "@/components/route-translations-provider";

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  return (
    <RouteTranslationsProvider lang={lang} namespaces={["app-sale"]}>
      {children}
    </RouteTranslationsProvider>
  );
}
