"use client";

import { useQuery } from "@tanstack/react-query";
import { POSHeader } from "@features/pos";
import { useStore } from "@features/stores";
import { usePOSSession } from "@features/pos";
import { getMyStorePublicProfileAction } from "@features/stores";
import { BusinessPageForm } from "./_components/business-page-form";
import { Skeleton } from "@/components/ui/skeleton";
import { PageTitle, Text } from "@/components/common/typography";
import { useTranslation } from "react-i18next";

export default function BusinessPageConfig() {
  const { t } = useTranslation("app-store-business-page");
  const { t: tNav } = useTranslation("app-business-nav");
  const storeId = useStore((state) => state.activeStore?.id);
  const { currentEmployee } = usePOSSession();

  const { data: profileData, isLoading } = useQuery({
    queryKey: ["store-public-profile", storeId, currentEmployee?.id],
    queryFn: async () => {
      if (!storeId || !currentEmployee?.id) return null;
      const result = await getMyStorePublicProfileAction({
        store_id: storeId,
        actor_employee_id: currentEmployee.id,
      });
      return result.data ?? null;
    },
    enabled: !!storeId && !!currentEmployee?.id,
  });

  return (
    <>
      <div className="sticky top-0 z-10">
        <POSHeader
          buttons={[
            {
              title: tNav("actions.goToSell"),
              icon: "IconShoppingCart",
              isPrimary: true,
              href: "/sell",
            },
          ]}
        />
      </div>
      <div className="w-full p-4 sm:p-6">
        <div className="mb-6">
          <PageTitle>{t("title")}</PageTitle>
          <Text variant="muted">{t("description")}</Text>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-80 w-full rounded-xl" />
          </div>
        ) : storeId && currentEmployee?.id ? (
          <BusinessPageForm
            storeId={storeId}
            actorEmployeeId={currentEmployee.id}
            profile={profileData ?? null}
          />
        ) : (
          <p className="text-sm text-muted-foreground">{t("loading")}</p>
        )}
      </div>
    </>
  );
}
