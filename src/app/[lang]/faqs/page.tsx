import initTranslations from "@/i18n";
import Header from "@/components/sections/header";
import Footer from "@/components/sections/footer";
import {
  FaqsSection,
  type FaqItem,
  type FaqLabels,
} from "@/components/marketing/faqs-section";

export default async function FaqsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["faq"]);
  const labels = t("labels", { returnObjects: true }) as FaqLabels;
  const faqs = t("items", { returnObjects: true }) as FaqItem[];

  return (
    <main>
      <Header />
      <div className="overflow-x-hidden">
        <FaqsSection faqs={faqs} labels={labels} />
        <Footer lang={lang} />
      </div>
    </main>
  );
}
