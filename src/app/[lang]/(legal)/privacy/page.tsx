import initTranslations from "@/i18n";
import {
  LegalDocumentPage,
  type LegalDocument,
} from "@/components/marketing/legal-document-page";

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["legal"]);
  const document = t("documents.privacy", {
    returnObjects: true,
  }) as LegalDocument;

  return (
    <LegalDocumentPage
      lang={lang}
      document={document}
      updatedLabel={t("ui.updated")}
    />
  );
}
