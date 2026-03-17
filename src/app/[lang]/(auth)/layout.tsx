import { TranslationsProvider } from "@/components/translation-provider";
import initTranslations from "@/i18n";

interface MarketingLayoutProps {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

export default async function Layout({ children, params }: MarketingLayoutProps) {
  const { lang } = await params;
  const namespaces = [
    "login",
    "signup",
    "password_reset",
    "update_password",
    "accept-invitation",
  ];
  const { resources } = await initTranslations(lang, namespaces);

  return (
    <TranslationsProvider
      namespaces={namespaces}
      locale={lang}
      resources={resources}
    >
      <main className="flex flex-col w-full items-center justify-center h-screen">
        {children}
      </main>
    </TranslationsProvider>
  );
}
