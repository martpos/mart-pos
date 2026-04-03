import initTranslations from "@/i18n";
import Section from "@/components/marketing/section";
import {
  FaqsSection,
  type FaqItem,
  type FaqLabels,
} from "@/components/marketing/faqs-section";

export default async function FAQ({ lang }: { lang: string }) {
  const { t } = await initTranslations(lang, ["faq"]);
  const labels = t("labels", { returnObjects: true }) as FaqLabels;
  const faqs = t("items", { returnObjects: true }) as FaqItem[];

  return (
    <Section id="faq" className="py-0">
      <FaqsSection compact faqs={faqs} labels={labels} />
    </Section>
  );
}
