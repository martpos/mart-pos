import { getLegalPosts } from "@/lib/content/legal";
import { siteConfig } from "@/lib/site-config/site-config-en";
import LegalCard from "./_components/legal-card";

export default async function LegalPage({
  params,
}: {
  params: Promise<{
    lang: string;
  }>;
}) {
  const { lang } = await params;
  const allPosts = await getLegalPosts(lang);

  const articles = await Promise.all(
    allPosts.sort((a: any, b: any) =>
      b.publishedAt.localeCompare(a.publishedAt)
    )
  );

  return (
    <>
      <div className="mx-auto w-full max-w-(--breakpoint-xl) px-2.5 lg:px-20 mt-24">
        <div className="text-center py-16">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
            Documentos Legales
          </h1>
          <p className="mt-4 text-xl text-muted-foreground max-w-2xl mx-auto">
            Aquí encontrarás la información legal de {siteConfig.name},
            incluyendo nuestros términos de servicio, política de privacidad y
            demás condiciones que rigen el uso de la plataforma.
          </p>
        </div>
      </div>

      <div className="min-h-[50vh] bg-white/50 shadow-[inset_10px_-50px_94px_0_rgb(199,199,199,0.2)] backdrop-blur-lg">
        <div className="mx-auto grid w-full max-w-(--breakpoint-xl) grid-cols-1 gap-8 px-2.5 py-10 lg:px-20 lg:grid-cols-3">
          {articles.map((data: any, idx) => (
            <LegalCard key={data.slug} data={data} priority={idx <= 1} />
          ))}
        </div>
      </div>
    </>
  );
}
