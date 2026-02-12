import { ReactNode } from "react";
import { getPosEmployeeSessionAction } from "@/pos/actions/get-pos-employee-session";
import { getActiveStoreSessionAction } from "@/pos/actions/get-active-store-session";
import SellLayoutClient from "./_components/sell-layout-client";

export default async function Layout({ children }: { children?: ReactNode }) {
  const { data: currentEmployee } = await getPosEmployeeSessionAction();
  const { data: activeStore } = await getActiveStoreSessionAction();

  return (
    <SellLayoutClient
      currentEmployee={currentEmployee as any}
      activeStore={activeStore}
    >
      {children}
    </SellLayoutClient>
  );
}
