import Footer from "@/components/sections/footer";
import Header from "@/components/sections/header";

type Props = {
  params: Promise<{ lang: string }>;
  children: React.ReactNode;
};

export default async function Layout({ children, params }: Props) {
  const { lang } = await params;

  return (
    <main>
      <Header />
      {children}
      <Footer lang={lang} />
    </main>
  );
}
