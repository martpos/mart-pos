import { TranslationsProvider } from "@/components/translation-provider";
import initTranslations from "@/i18n";

interface RouteTranslationsProviderProps {
  children: React.ReactNode;
  lang: string;
  namespaces: string[];
}

export default async function RouteTranslationsProvider({
  children,
  lang,
  namespaces,
}: RouteTranslationsProviderProps) {
  const { resources } = await initTranslations(lang, namespaces);

  return (
    <TranslationsProvider
      namespaces={namespaces}
      locale={lang}
      resources={resources}
    >
      {children}
    </TranslationsProvider>
  );
}
