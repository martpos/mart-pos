// import Testimonials from "@/components/sections/testimonials";
// import Logos from "@/components/sections/logos";
import BlogSection from "@/components/sections/blog";
import CTA from "@/components/sections/cta";
import FAQ from "@/components/sections/faq";
import Features from "@/components/sections/features";
import Footer from "@/components/sections/footer";
import Header from "@/components/sections/header";
import Hero from "@/components/sections/hero";
import HowItWorks from "@/components/sections/how-it-works";
import PricingSection from "@/components/sections/pricing";
import Problem from "@/components/sections/problem";
import Solution from "@/components/sections/solution";
import { Spotlight } from "@/components/ui/spotlight";
import { Suspense } from "react";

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
      <div className="flex size-full items-center justify-center overflow-hidden">
        <Spotlight
          className="-top-40 left-0 md:-top-20 md:left-60"
          fill="white"
        />
      </div>
      <Header />
      <div className="overflow-x-hidden">
        <Hero />
        {/* <Logos /> */}
        <Problem />
        <Solution />
        <HowItWorks />
        {/* <TestimonialsCarousel /> */}
        <Features />
        {/* <Testimonials /> */}
        <Suspense fallback={<>cargando</>}>
          <PricingSection />
        </Suspense>
        <FAQ lang={lang} />
        <BlogSection lang={lang} />
        <CTA />
        <Footer lang={lang} />
      </div>
    </main>
  );
}
