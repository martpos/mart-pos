import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { ReactNode } from "react";
import BillingNav from "./components/billing-nav";
import PlanModal from "./components/plan-modal";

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

  return (
    <SidebarInset>
      <SiteHeader>All Stores</SiteHeader>
      <PlanModal />
      <div className="min-h-screen w-full bg-background p-6 lg:p-12">
        <div className="mx-auto max-w-5xl space-y-8">
          <BillingNav lang={lang} />
          {children}
        </div>
      </div>
    </SidebarInset>
  );
}
