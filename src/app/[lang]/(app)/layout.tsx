import { Metadata } from "next";
import AppLayoutClient from "./_components/app-layout-client";
import { getActiveStoreSessionAction } from "@/pos/actions/store/get-active-store-session";
import { checkUserBusinessStatusAction } from "@/pos/actions/check-user-business-status";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Mart POS",
};

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { data: status, error } = await checkUserBusinessStatusAction();
  const shouldRedirectToSetup =
    !error &&
    !!status &&
    (!status.has_business || !status.has_employee);

  if (shouldRedirectToSetup) {
    redirect(`/${lang}/setup`);
  }
  const { data: activeStore } = await getActiveStoreSessionAction();

  return <AppLayoutClient activeStore={activeStore}>{children}</AppLayoutClient>;
}
