import RouteTranslationsProvider from "@/components/route-translations-provider";

export default async function EmployeeLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const namespaces = ["app-employee", "settings"];

  return (
    <RouteTranslationsProvider lang={lang} namespaces={namespaces}>
      {children}
    </RouteTranslationsProvider>
  );
}
