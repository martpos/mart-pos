import { ReactNode } from "react";
import { getActiveStoreSessionAction } from "@/pos/actions/store/get-active-store-session";
import SellLayoutClient from "./_components/sell-layout-client";

export default async function Layout({ children }: { children?: ReactNode }) {
  const { data: activeStore } = await getActiveStoreSessionAction();

  return (
    <SellLayoutClient activeStore={activeStore}>
      {children}
    </SellLayoutClient>
  );
}
