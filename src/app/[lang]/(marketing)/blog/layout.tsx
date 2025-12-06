import Footer from "@/components/sections/footer";
import Header from "@/components/sections/header";
import { constructMetadata } from "@/lib/utils";
import type LayoutProps from "next";

export const metadata = constructMetadata({
  title: "Mart POS | Blog",
  description:
    "Read the latest articles and updates on Mart POS, your go-to point of sale solution.",
});

export default async function Layout(props: LayoutProps<"/[lang]">) {
  const { children } = props;
  const { lang } = await props.params;

  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer lang={lang} />
    </>
  );
}
