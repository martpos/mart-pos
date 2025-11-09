import Footer from "@/components/sections/footer";
import Header from "@/components/sections/header";
import { constructMetadata } from "@/lib/utils";

interface MarketingLayoutProps {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

export const metadata = constructMetadata({
  title: "Mart POS | Blog",
  description:
    "Read the latest articles and updates on Mart POS, your go-to point of sale solution.",
});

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
