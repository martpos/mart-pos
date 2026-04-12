"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { GenericExpandableList } from "@features/pos";
import { GenericListSkeleton } from "@features/pos";
import { PaginationTable } from "@features/pos";
import { StoreAccessBlockedState } from "@/components/store/store-access-blocked-state";
import { useStore } from "@features/stores";
import {
  formatDateTime as formatDateTimeRaw,
  formatDateOnly as formatDateOnlyRaw,
} from "@/lib/format/date-time";
import {
  useStockFilters,
  useStockMovements,
} from "@features/inventory";
import { useStoreAccess } from "@features/stores";
import {
  IconPackage,
  IconTrendingUp,
  IconTrendingDown,
  IconAdjustments,
  IconSearchOff,
  IconFilterOff,
  IconHistoryOff,
  IconPlus,
} from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { useParams } from "next/navigation";
import { useActiveStoreEnvironment } from "@features/stores";

export default function InventoryAdjustmentsPage() {
  const { t } = useTranslation("app-store-stock-movements");
  const { t: tAccess } = useTranslation("app-store-access");
  const params = useParams<{ lang: string }>();
  const lang = typeof params?.lang === "string" ? params.lang : "es";
  const activeStore = useStore((s) => s.activeStore);
  const activeStoreTimezone = activeStore?.timezone ?? null;

  const formatMovementDateTime = (value: string | null | undefined, movementTimezone: string | null) =>
    formatDateTimeRaw(value, { locale: lang, timeZone: movementTimezone ?? activeStoreTimezone });

  const formatMovementDateOnly = (value: string | null | undefined, movementTimezone: string | null) =>
    formatDateOnlyRaw(value, { locale: lang, timeZone: movementTimezone ?? activeStoreTimezone });
  const [page, setPage] = useState(1);
  const [mounted, setMounted] = useState(false);

  const activeStoreId = useStore((state) => state.activeStore?.id);
  const { environment } = useActiveStoreEnvironment(activeStoreId);
  const storeAccess = useStoreAccess();
  const { type, search, setFilter, syncScope } = useStockFilters();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    syncScope(activeStoreId);
  }, [activeStoreId, environment, syncScope]);

  useEffect(() => {
    setPage(1);
  }, [type, search, environment]);

  const { data, isLoading, isError, isFetching, isPlaceholderData } =
    useStockMovements({
      storeId: activeStoreId || "",
      type: type,
      page: page,
      limit: 20,
    });

  if (!mounted || isLoading || !activeStoreId) {
    return (
      <div className="p-4 flex h-full flex-col w-full gap-4">
        <GenericListSkeleton rows={10} />
      </div>
    );
  }

  if (!storeAccess.loading && !storeAccess.stockHistoryUnlocked) {
    return (
      <StoreAccessBlockedState
        title={tAccess("salesHistory.title")}
        description={tAccess("salesHistory.description")}
        actions={[
          {
            label: tAccess("actions.goSell"),
            href: `/${lang}/sell`,
          },
        ]}
      />
    );
  }

  const getTypeLabel = (value: string) => {
    if (value === "in") return t("types.in");
    if (value === "out") return t("types.out");
    if (value === "adjust" || value === "addition") return t("types.adjust");
    return value;
  };

  if (isError) {
    return (
      <div className="flex min-h-100 flex-col items-center justify-center text-destructive">
        <IconHistoryOff className="size-12 mb-2 opacity-20" />
        <p>{t("errors.loadHistory")}</p>
      </div>
    );
  }

  const movements = data || [];
  const totalCount = movements[0]?.total_count || 0;
  const totalPages = Math.ceil(totalCount / 20) || 1;

  // 3. El Empty solo se muestra cuando el servidor confirma que NO hay datos (isFetching false)
  const showEmpty = movements.length === 0 && !isFetching && !isPlaceholderData;

  if (showEmpty) {
    const isSearching = search && search.trim() !== "";
    const isFiltered = type !== "all";

    return (
      <div className="p-4 flex h-full flex-col w-full gap-4">
        <Empty>
          <EmptyHeader>
            <EmptyMedia>
              {isSearching ? (
                <IconSearchOff className="size-12 text-muted-foreground/50" />
              ) : isFiltered ? (
                <IconFilterOff className="size-12 text-muted-foreground/50" />
              ) : (
                <IconHistoryOff className="size-12 text-muted-foreground/50" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {isSearching
                ? t("empty.noMatches")
                : isFiltered
                  ? t("empty.noTypeMovements", { type: getTypeLabel(type) })
                  : t("empty.noActivity")}
            </EmptyTitle>
            <EmptyDescription>
              {isSearching
                ? t("empty.searchDescription", { query: search })
                : isFiltered
                  ? t("empty.filterDescription", { type: getTypeLabel(type) })
                  : t("empty.noRecords")}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {isSearching || isFiltered ? (
              <Button
                variant="outline"
                onClick={() => {
                  setFilter("type", "all");
                  setFilter("search", "");
                }}
              >
                {t("actions.clearFilters")}
              </Button>
            ) : (
              <Button asChild variant="default" className="gap-2">
                <Link href={`/${lang}/store/products`}>
                  <IconPlus className="size-4" /> {tAccess("actions.goProducts")}
                </Link>
              </Button>
            )}
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "p-4 flex h-full flex-col w-full gap-4 transition-opacity duration-200",
        isFetching ? "opacity-60 pointer-events-none" : "opacity-100",
      )}
    >
      <GenericExpandableList
        items={movements}
        identifier={(item) => item.id}
        mainInfo={{
          title: () => t("list.main.title"),
          subtitle: (item) =>
            t("list.main.productId", { id: item.product_id.slice(0, 8) }),
          mobileSubtitle: (item) => item.reason,
          showImageContainer: false,
          fallbackIcon: (
            <IconPackage className="size-5 text-muted-foreground" />
          ),
        }}
        columns={[
          {
            label: t("list.columns.quantity"),
            render: (item) => (
              <div
                className={cn(
                  ["in", "addition"].includes(item.type)
                    ? "text-green-600"
                    : "text-red-600",
                )}
              >
                {["in", "addition"].includes(item.type) ? "+" : "-"}
                {item.quantity}
              </div>
            ),
          },
          {
            label: t("list.columns.type"),
            render: (item) => (
              <span className="text-sm text-muted-foreground capitalize">
                {getTypeLabel(item.type)}
              </span>
            ),
          },
          {
            label: t("list.columns.date"),
            render: (item) => formatMovementDateOnly(item.created_at, item.movement_timezone),
          },
        ]}
        detailGroups={[
          {
            items: [
              {
                label: t("list.details.adjustReason"),
                render: (item) => item.reason || t("list.details.noReason"),
              },
              {
                label: t("list.details.reference"),
                render: (item) =>
                  item.ref_table
                    ? `${item.ref_table} (${item.ref_id?.slice(0, 8)})`
                    : t("list.details.na"),
              },
            ],
          },
          {
            items: [
              {
                label: t("list.details.registeredBy"),
                render: (item) => item.created_by.slice(0, 8),
              },
              {
                label: t("list.details.dateTime"),
                render: (item) => formatMovementDateTime(item.created_at, item.movement_timezone),
              },
            ],
          },
        ]}
        statusBadge={(item) => {
          const isPositive = ["in", "addition"].includes(item.type);
          const isAdjustment = item.type === "adjust";

          return (
            <Badge
              variant={
                isPositive
                  ? "default"
                  : isAdjustment
                    ? "outline"
                    : "destructive"
              }
              className="capitalize"
            >
              {isPositive ? (
                <IconTrendingUp className="size-3 mr-1" />
              ) : isAdjustment ? (
                <IconAdjustments className="size-3 mr-1" />
              ) : (
                <IconTrendingDown className="size-3 mr-1" />
              )}
              {getTypeLabel(item.type)}
            </Badge>
          );
        }}
      />

      <div className="mt-auto py-4">
        <PaginationTable
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
          isLoading={isFetching}
        />
      </div>
    </div>
  );
}
