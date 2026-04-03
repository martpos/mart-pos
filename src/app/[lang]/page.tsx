// import Testimonials from "@/components/sections/testimonials";
// import Logos from "@/components/sections/logos";
import BlogSection from "@/components/sections/blog";
import CTA from "@/components/sections/cta";
import AdvancedFeaturesSection from "@/components/sections/advanced-features";
import FAQ from "@/components/sections/faq";
import Features from "@/components/sections/features";
import Footer from "@/components/sections/footer";
import Header from "@/components/sections/header";
import Hero from "@/components/sections/hero";
import HowItWorks from "@/components/sections/how-it-works";
import HowItWorksCta from "@/components/sections/how-it-works-cta";
import PricingSection from "@/components/sections/pricing";
import Problem from "@/components/sections/problem";
import Solution from "@/components/sections/solution";
import { Spotlight } from "@/components/ui/spotlight";
import { headers } from "next/headers";
import { Suspense } from "react";
import { RecommendedLanguageAlert } from "@/components/common/recommended-language-alert";

export default async function Home({
  params,
}: {
  params: Promise<{
    lang: string;
  }>;
}) {
  const requestHeaders = await headers();
  const country = requestHeaders.get("x-vercel-ip-country");
  const city = requestHeaders.get("x-vercel-ip-city");

  const countryToLang: Record<string, string> = {
    MX: "es",
    CO: "es-CO",
    AR: "es",
    CL: "es",
    PE: "es",
    ES: "es",
    US: "en",
    CA: "en",
    BR: "pt",
    PT: "pt",
  };

  const recommendedLang = countryToLang[country ?? "US"];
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

      <RecommendedLanguageAlert
        userLang={lang}
        recommendedLang={recommendedLang}
      />

      <div className="overflow-x-hidden">
        <Hero />
        <Problem />
        <Solution />
        <HowItWorks />
        <AdvancedFeaturesSection />
        <HowItWorksCta />
        <Features
          userLocation={
            city && country ? `${city}, ${country}` : (country ?? undefined)
          }
        />
        <FAQ lang={lang} />
        <CTA />
        <Footer lang={lang} />
      </div>
    </main>
  );
}
