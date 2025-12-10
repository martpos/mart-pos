import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { ReactNode } from "react";
import BillingNav from "./components/billing-nav";
import PlanModal from "./components/plan-modal";
import { SubscriptionStatusCard } from "./components/subscription-status-card";
import { createServer } from "@/lib/supabase/server";
import { headers } from "next/headers";

interface BillingLayoutProps {
  children: ReactNode;
  params: Promise<{
    lang: string;
  }>;
}

export default async function BillingLayout({
  children,
  params,
}: BillingLayoutProps) {
  const { lang } = await params;
  const supabase = await createServer();
  const country = (await headers()).get("x-vercel-ip-country");
  const { data: plan } = await supabase
    .rpc("get_subscription", {
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("*")
    .single();

  return (
    <SidebarInset>
      <SiteHeader>Billing and Subscriptions</SiteHeader>
      <PlanModal country={country} />

      <div className="min-h-screen w-full bg-background p-6 lg:p-12">
        <div className="space-y-8">
          <SubscriptionStatusCard subscription={plan} />
          <BillingNav lang={lang} />
          {children}
        </div>
      </div>
    </SidebarInset>
  );
}
