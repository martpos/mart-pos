import { headers } from "next/headers";
import { SubscriptionPlansContent } from "./_components/subscription-plans-content";

interface Props {
  params: Promise<{ lang: string }>;
}

export default async function SubscriptionsPlansPage({ params }: Props) {
  const { lang } = await params;
  const country = (await headers()).get("x-vercel-ip-country");

  return <SubscriptionPlansContent country={country} lang={lang} />;
}
