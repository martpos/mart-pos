import Footer from "@/components/sections/footer";
import Header from "@/components/sections/header";

interface Props {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

export default async function Layout({ children, params }: Props) {
  const { lang } = await params;

  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer lang={lang} />
    </>
  );
}
