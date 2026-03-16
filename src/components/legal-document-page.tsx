export type LegalSection = {
  id: string;
  title: string;
  paragraphs: string[];
};

export type LegalDocument = {
  title: string;
  description: string;
  updatedAt: string;
  sections: LegalSection[];
};

function formatUpdatedDate(date: string, lang: string) {
  return new Date(date).toLocaleDateString(lang === "en" ? "en-US" : "es-CO", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function LegalDocumentPage({
  lang,
  document,
  updatedLabel,
}: {
  lang: string;
  document: LegalDocument;
  updatedLabel: string;
}) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 md:px-6 md:py-20">
      <article className="mx-auto max-w-3xl">
        <header className="mb-10 space-y-4 text-center">
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
            {document.title}
          </h1>
          <p className="mx-auto max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
            {document.description}
          </p>
          <p className="text-sm text-muted-foreground">
            {updatedLabel}: {formatUpdatedDate(document.updatedAt, lang)}
          </p>
        </header>

        <div className="space-y-10">
          {document.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 space-y-4"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                {section.title}
              </h2>
              <div className="space-y-4 text-base leading-7 text-muted-foreground">
                {section.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </section>
  );
}
