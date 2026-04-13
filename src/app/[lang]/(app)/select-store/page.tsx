import { getActiveStoreSessionAction, getStoresAction } from "@features/stores";
import { redirect } from "next/navigation";
import { SelectStoreClient } from "./_components/select-store-client";

export default async function SelectStorePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const { data: stores } = await getStoresAction();
  const storeList = Array.isArray(stores) ? stores : [];

  if (storeList.length === 0) {
    redirect(`/${lang}/setup`);
  }

  if (storeList.length === 1) {
    redirect(`/${lang}/store`);
  }

  const { data: activeStore } = await getActiveStoreSessionAction();
  if (activeStore?.id) {
    redirect(`/${lang}/store`);
  }

  return <SelectStoreClient stores={storeList} />;
}
