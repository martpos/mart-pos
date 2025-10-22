// import Testimonials from "@/components/sections/testimonials";
// import Logos from "@/components/sections/logos";
// import Pricing from "@/components/sections/pricing";
// import Blog from "@/components/sections/blog";
import { GridPattern } from "@/components/magicui/grid-pattern";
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
import TestimonialsCarousel from "@/components/sections/testimonials-carousel";
import { cn } from "@/lib/utils";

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
        <GridPattern
          width={20}
          height={20}
          x={-1}
          y={-1}
          className={cn(
            "[mask-image:linear-gradient(to_bottom_right,white,transparent,transparent)] "
          )}
        />
      </div>
      <Header />
      <Hero />
      {/* <Logos /> */}
      <Problem />
      <Solution />
      <HowItWorks />
      <TestimonialsCarousel />
      <Features />
      {/* <Testimonials /> */}
      <PricingSection />
      <FAQ lang={lang} />
      <BlogSection />
      <CTA />
      <Footer lang={lang} />
    </main>
  );
}
