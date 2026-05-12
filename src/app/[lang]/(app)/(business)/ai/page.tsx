import initTranslations from "@/i18n";
import { AIAssistantScreen } from "@features/ai-assistant/components/ai-assistant-screen";

interface Props {
  params: Promise<{ lang: string }>;
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  await initTranslations(lang, ["app-ai"]);

  return <AIAssistantScreen />;
}
