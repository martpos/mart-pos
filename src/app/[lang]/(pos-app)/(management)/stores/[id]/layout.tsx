import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import initTranslations from "@/i18n";
import { createServer } from "@/lib/supabase/server";
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconBan,
  IconBuildingStore,
  IconShieldOff,
  IconUserX,
} from "@tabler/icons-react";
import { Metadata } from "next";
import Link from "next/link";
import { LayoutUI } from "./components/layout-ui";
import { StoreDeactivatedCard } from "./components/store-deactivated-card";
import { PersistLastStore } from "../../../_components/persist-last-store";

export const metadata: Metadata = {
  title: "Gestión de Tienda",
  description: "Panel de administración de la tienda",
};

export default async function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string; lang: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId, lang } = await params;
  const { t } = await initTranslations(lang, ["store"]);

  const { data: singleStore, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: storeId }
  );

  const errorMessage = storeError?.message || "";

  if (errorMessage.includes("STORE_INACTIVE_OWNER")) {
    return <StoreDeactivatedCard storeId={storeId} />;
  }

  if (errorMessage.includes("STORE_INACTIVE_EMPLOYEE")) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center p-6">
        <PersistLastStore storeId={""} />;
        <Empty>
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="bg-amber-100 dark:bg-amber-900/20"
            >
              <IconBan className="h-10 w-10 text-amber-500 dark:text-amber-400" />
            </EmptyMedia>
            <EmptyTitle>
              {t("layout.statuses.store_deactivated_owner.title")}
            </EmptyTitle>
            <EmptyDescription>
              {t("layout.statuses.store_deactivated_owner.description")}
            </EmptyDescription>
          </EmptyHeader>

          <EmptyContent>
            <Button asChild variant="outline">
              <Link href="/stores">
                <IconArrowLeft className="mr-2 h-4 w-4" />
                {t("layout.buttons.back_to_stores")}
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  if (errorMessage.includes("EMPLOYEE_DEACTIVATED")) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center p-6">
        <PersistLastStore storeId={""} />
        <Empty>
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="bg-amber-100 dark:bg-amber-900/20"
            >
              <IconUserX className="h-10 w-10 text-amber-500 dark:text-amber-400" />
            </EmptyMedia>
            <EmptyTitle>
              {t("layout.statuses.employee_deactivated.title")}
            </EmptyTitle>
            <EmptyDescription>
              {t("layout.statuses.employee_deactivated.description")}
            </EmptyDescription>
          </EmptyHeader>

          <EmptyContent>
            <Button asChild variant="outline">
              <Link href="/stores">
                <IconArrowLeft className="mr-2 h-4 w-4" />
                {t("layout.buttons.back_to_stores")}
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  if (storeError || !singleStore) {
    const isAccessDenied =
      errorMessage.includes("ACCESS_DENIED") ||
      errorMessage.includes("Access denied");

    let errorTitle = "";
    let errorDescription = "";
    let Icon = IconAlertTriangle;

    if (isAccessDenied) {
      errorTitle = t("layout.statuses.access_denied.title");
      errorDescription = t("layout.statuses.access_denied.description");
      Icon = IconShieldOff;
    } else if (errorMessage.includes("STORE_NOT_FOUND")) {
      errorTitle = t("layout.statuses.not_found.title");
      errorDescription = t("layout.statuses.not_found.description");
      Icon = IconBuildingStore;
    } else {
      errorTitle = t("layout.statuses.generic_error.title");
      errorDescription =
        errorMessage || t("layout.statuses.generic_error.description");
    }

    return (
      <div className="flex min-h-[80vh] items-center justify-center p-6">
        <PersistLastStore storeId={""} />
        <Empty>
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="bg-red-100 dark:bg-red-900/20"
            >
              <Icon className="h-10 w-10 text-red-500 dark:text-red-400" />
            </EmptyMedia>
            <EmptyTitle>{errorTitle}</EmptyTitle>
            <EmptyDescription>{errorDescription}</EmptyDescription>
          </EmptyHeader>

          <EmptyContent className="space-x-3">
            <Button asChild variant="outline">
              <Link href="/stores">
                <IconArrowLeft className="mr-2 h-4 w-4" />
                {t("layout.buttons.back_to_list")}
              </Link>
            </Button>

            {isAccessDenied ? (
              <Button asChild>
                <Link href="/support">
                  {t("layout.buttons.contact_support")}
                </Link>
              </Button>
            ) : (
              <Button asChild>
                <Link href="/stores/new">
                  {t("layout.buttons.create_new_store")}
                </Link>
              </Button>
            )}
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  const headerName = t("layout.active_store_header", {
    name: singleStore.name,
  });

  return (
    <>
      <SiteHeader>{headerName}</SiteHeader>
      <LayoutUI singleStore={singleStore}>{children}</LayoutUI>
    </>
  );
}
