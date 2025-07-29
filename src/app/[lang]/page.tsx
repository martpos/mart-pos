// import Testimonials from "@/components/sections/testimonials";
// import Logos from "@/components/sections/logos";
// import Pricing from "@/components/sections/pricing";
// import Blog from "@/components/sections/blog";
import CTA from "@/components/sections/cta";
import FAQ from "@/components/sections/faq";
import Features from "@/components/sections/features";
import Footer from "@/components/sections/footer";
import Header from "@/components/sections/header";
import Hero from "@/components/sections/hero";
import HowItWorks from "@/components/sections/how-it-works";
import Problem from "@/components/sections/problem";
import Solution from "@/components/sections/solution";
import TestimonialsCarousel from "@/components/sections/testimonials-carousel";

export default async function Home({
  params,
}: {
  params: Promise<{
    lang: string;
  }>;
}) {
  const { lang } = await params;

  return (
    <main>
      <Header />
      <Hero />
      {/* <Logos /> */}
      <Problem />
      <Solution />
      <HowItWorks />
      <TestimonialsCarousel />
      <Features />
      {/* <Testimonials /> */}
      {/* <Pricing /> */}
      <FAQ lang={lang} />
      {/* <Blog /> */}
      <CTA />
      <Footer lang={lang} />
    </main>
  );
}
