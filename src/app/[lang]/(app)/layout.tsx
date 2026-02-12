import { Metadata } from "next";
import AppLayoutClient from "./_components/app-layout-client";
import { getPosEmployeeSessionAction } from "@/pos/actions/get-pos-employee-session";
import { getActiveStoreSessionAction } from "@/pos/actions/get-active-store-session";
import { checkUserBusinessStatusAction } from "@/pos/actions/check-user-business-status";
import { redirect } from "next/navigation";
import { getPosFocusModeAction } from "./_actions/focus-mode";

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
  const { data: status } = await checkUserBusinessStatusAction();
  if (!status?.has_business || !status?.has_employee) {
    redirect(`/${lang}/setup`);
  }
  const { data: currentEmployee } = await getPosEmployeeSessionAction();
  const { data: activeStore } = await getActiveStoreSessionAction();
  const { enabled: isFocusModeEnabled } = await getPosFocusModeAction();

  return (
    <AppLayoutClient
      currentEmployee={currentEmployee as any}
      activeStore={activeStore}
      isFocusModeEnabled={isFocusModeEnabled}
    >
      {children}
    </AppLayoutClient>
  );
}
