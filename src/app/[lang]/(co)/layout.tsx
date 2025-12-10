import Header from "@/components/sections/header";
import { notFound } from "next/navigation";
import CTA from "@/components/sections/cta";
import Footer from "@/components/sections/footer";

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  if (lang !== "es-CO") {
    notFound();
  }

  return (
    <main>
      <Header />
      {children}
      <CTA />
      <Footer lang={lang} />
    </main>
  );
}
