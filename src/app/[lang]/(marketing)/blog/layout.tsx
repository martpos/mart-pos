import Footer from "@/components/sections/footer";
import Header from "@/components/sections/header";

interface MarketingLayoutProps {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

export default async function Layout({
  children,
  params,
}: MarketingLayoutProps) {
  const { lang } = await params;

  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer lang={lang} />
    </>
  );
}
