import { headers } from "next/headers";

import { PublicPricingContent } from "./_components/public-pricing-content";

interface Props {
  params: Promise<{ lang: string }>;
}

export default async function PricingPage({ params }: Props) {
  const { lang } = await params;
  const country = (await headers()).get("x-vercel-ip-country");

  return <PublicPricingContent country={country} lang={lang} />;
}
