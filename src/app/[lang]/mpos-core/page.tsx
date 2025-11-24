import initTranslations from "@/i18n";
import { HeroMP } from "./_components/hero-mp";

export default async function MpCorePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { t } = await initTranslations(lang, ["mp-core-page"]);

  return (
    <div className="w-full pb-20">
      {/* HERO */}
      <HeroMP lang={lang} />

      {/* DOCUMENTACIÓN */}
      <section className="w-full px-4 max-w-3xl mx-auto prose prose-neutral dark:prose-invert pt-20 pb-20">
        <h2>{t("doc.what_title")}</h2>
        <p>{t("doc.what_text")}</p>

        <h2>{t("doc.purpose_title")}</h2>

        <h3>{t("doc.feature1_title")}</h3>
        <p>{t("doc.feature1_text")}</p>

        <h3>{t("doc.feature2_title")}</h3>
        <p>{t("doc.feature2_text")}</p>

        <h3>{t("doc.feature3_title")}</h3>
        <p>{t("doc.feature3_text")}</p>

        <h3>{t("doc.feature4_title")}</h3>
        <ul>
          <li>{t("doc.feature4_li1")}</li>
          <li>{t("doc.feature4_li2")}</li>
          <li>{t("doc.feature4_li3")}</li>
          <li>{t("doc.feature4_li4")}</li>
        </ul>

        <h3>{t("doc.feature5_title")}</h3>
        <p>{t("doc.feature5_text")}</p>

        <h2>{t("doc.detect_title")}</h2>
        <p>
          {t("doc.detect_text", {
            link: (
              <a href="https://martpos.app/settings" target="_blank">
                https://martpos.app/settings
              </a>
            ),
          })}
        </p>

        <h2>{t("doc.requirements_title")}</h2>
        <ul>
          <li>{t("doc.requirements_li1")}</li>
          <li>{t("doc.requirements_li2")}</li>
          <li>{t("doc.requirements_li3")}</li>
        </ul>

        <h2>{t("doc.install_title")}</h2>
        <p style={{ whiteSpace: "pre-line" }}>{t("doc.install_text")}</p>

        <h2>{t("doc.summary_title")}</h2>
        <p>{t("doc.summary_text")}</p>
      </section>
    </div>
  );
}
