import RouteTranslationsProvider from "@/components/route-translations-provider";
import Footer from "@/components/sections/footer";
import Header from "@/components/sections/header";

export default async function PricingLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const namespaces = ["app-subscriptions", "landing"];

  return (
    <RouteTranslationsProvider lang={lang} namespaces={namespaces}>
      <main>
        <Header />
        {children}
        <Footer lang={lang} />
      </main>
    </RouteTranslationsProvider>
  );
}
