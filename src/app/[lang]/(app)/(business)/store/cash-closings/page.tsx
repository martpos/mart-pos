"use client";

import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  ExpandableList,
  ExpandableListSkeleton,
  PaginationTable,
  useCashSessionsFilters,
  useCashSessionsHistory,
  type CashSession,
} from "@features/pos";
import { useStore, useStoreDateFormatter } from "@features/stores";
import {
  formatDateTime as formatDateTimeRaw,
  formatDateOnly as formatDateOnlyRaw,
} from "@/lib/format/date-time";
import {
  IconAlertTriangle,
  IconCheck,
  IconReportMoney,
  IconTrendingUp,
} from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "next/navigation";
import { HeaderNavCashClosings } from "./_components/header-nav-cash-closings";

const LIMIT = 20;

function VarianceBadge({
  variance,
  t,
}: {
  variance: number;
  t: (k: string, opts?: any) => string;
}) {
  if (variance === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600 dark:text-emerald-400">
        <IconCheck className="size-4! shrink-0" />
        {t("variance.balanced")}
      </span>
    );
  }
  if (variance > 0) {
    return (
      <span className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400">
        <IconTrendingUp className="size-4! shrink-0" />
        {t("variance.surplus")} {formatCurrency(variance)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-sm font-medium text-destructive">
      <IconAlertTriangle className="size-4! shrink-0" />
      {t("variance.shortage")} {formatCurrency(Math.abs(variance))}
    </span>
  );
}

function formatCurrency(value: number, currency = "COP") {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDuration(minutes: number, t: (k: string, opts?: any) => string) {
  const totalMinutes = Math.round(minutes);
  if (totalMinutes < 60) {
    return t("duration.minutes", { count: totalMinutes });
  }
  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMins = totalMinutes % 60;
  if (totalHours < 24) {
    return remainingMins > 0
      ? t("duration.hoursMinutes", {
          hours: totalHours,
          minutes: remainingMins,
        })
      : t("duration.hours", { count: totalHours });
  }
  const days = Math.floor(totalHours / 24);
  const remainingHours = totalHours % 24;
  return remainingHours > 0
    ? t("duration.daysHours", { days, hours: remainingHours })
    : t("duration.days", { count: days });
}

export default function CashClosingsPage() {
  const { t } = useTranslation("app-store-cash-closings");
  const activeStore = useStore((s) => s.activeStore);
  const params = useParams<{ lang: string }>();
  const lang = typeof params?.lang === "string" ? params.lang : "es";

  const formatSessionDateTime = (value: string | null | undefined, sessionTimezone: string | null) =>
    formatDateTimeRaw(value, { locale: lang, timeZone: sessionTimezone ?? activeStore?.timezone ?? null });

  const formatSessionDateOnly = (value: string | null | undefined, sessionTimezone: string | null) =>
    formatDateOnlyRaw(value, { locale: lang, timeZone: sessionTimezone ?? activeStore?.timezone ?? null });
  const storeId = activeStore?.id ?? "";
  const { status, search, syncScope } = useCashSessionsFilters();
  const [page, setPage] = useState(1);

  useEffect(() => {
    syncScope(storeId);
  }, [storeId, syncScope]);

  useEffect(() => {
    setPage(1);
  }, [status, search]);

  const { data, isFetching, isLoading } = useCashSessionsHistory({
    storeId,
    status,
    search,
    page,
    limit: LIMIT,
    enabled: !!storeId,
  });

  const sessions = data ?? [];

  const totalCount = data?.[0]?.total_count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / LIMIT));
  const isEmpty = !isLoading && sessions.length === 0;

  return (
    <>
      <HeaderNavCashClosings />

      <div className="flex flex-1 flex-col gap-4 p-4">
        {isLoading ? (
          <ExpandableListSkeleton rows={5} columnsCount={3} />
        ) : isEmpty ? (
          <Empty>
            <EmptyHeader>
              <EmptyContent>
                <IconReportMoney className="size-8 text-muted-foreground/40" />
              </EmptyContent>
            </EmptyHeader>
            <EmptyContent>
              <EmptyTitle>{t("empty.title")}</EmptyTitle>
              <EmptyDescription>{t("empty.description")}</EmptyDescription>
            </EmptyContent>
          </Empty>
        ) : (
          <>
            <ExpandableList<CashSession>
              items={sessions}
              identifier={(s) => s.session_id}
              mainInfo={{
                title: (s) => s.cash_register_name,
                subtitle: (s) =>
                  `${s.opened_by_employee_name} · ${formatSessionDateOnly(s.opened_at, s.session_timezone)}`,
                mobileSubtitle: (s) => formatSessionDateOnly(s.opened_at, s.session_timezone),
                showImageContainer: false,
              }}
              columns={[
                {
                  label: t("columns.sales"),
                  render: (s) => String(s.total_sales_count),
                },
                {
                  label: t("columns.total"),
                  render: (s) => formatCurrency(s.total_sales_amount),
                },
                {
                  label: t("columns.duration"),
                  render: (s) => formatDuration(s.duration_minutes, t),
                },
              ]}
              statusBadge={(s) => (
                <Badge variant={s.status === "open" ? "default" : "secondary"}>
                  {t(`statuses.${s.status}`)}
                </Badge>
              )}
              detailGroups={[
                {
                  items: [
                    {
                      label: t("details.openedBy"),
                      render: (s) => s.opened_by_employee_name,
                    },
                    {
                      label: t("details.closedBy"),
                      render: (s) => s.closed_by_employee_name ?? "—",
                      hidden: (s) => s.status === "open",
                    },
                    {
                      label: t("details.openedAt"),
                      render: (s) => formatSessionDateTime(s.opened_at, s.session_timezone),
                    },
                    {
                      label: t("details.closedAt"),
                      render: (s) => formatSessionDateTime(s.closed_at, s.session_timezone),
                    },
                    {
                      label: t("details.notes"),
                      render: (s) => s.notes ?? "—",
                      hidden: (s) => !s.notes,
                    },
                  ],
                },
                {
                  items: [
                    {
                      label: t("details.openingCash"),
                      render: (s) => formatCurrency(s.opening_cash),
                    },
                    {
                      label: t("details.closingCash"),
                      render: (s) => formatCurrency(s.closing_cash),
                      hidden: (s) => s.status === "open",
                    },
                    {
                      label: t("details.expectedCash"),
                      render: (s) => formatCurrency(s.expected_cash),
                      hidden: (s) => s.status === "open",
                    },
                    {
                      label: t("details.variance"),
                      render: (s) => (
                        <VarianceBadge variance={s.cash_variance} t={t} />
                      ),
                      hidden: (s) => s.status === "open",
                    },
                    {
                      label: t("details.refunds"),
                      render: (s) =>
                        `${s.total_refunds_count} · ${formatCurrency(s.total_refunds_amount)}`,
                      hidden: (s) => s.total_refunds_count === 0,
                    },
                  ],
                },
                {
                  items: [
                    {
                      label: t("details.cashSales"),
                      render: (s) => formatCurrency(s.cash_sales_amount),
                    },
                    {
                      label: t("details.cardSales"),
                      render: (s) => formatCurrency(s.card_sales_amount),
                    },
                    {
                      label: t("details.mixedSales"),
                      render: (s) => formatCurrency(s.mixed_sales_amount),
                      hidden: (s) => s.mixed_sales_amount === 0,
                    },
                    {
                      label: t("details.subtotal"),
                      render: (s) => formatCurrency(s.total_subtotal),
                    },
                    {
                      label: t("details.taxes"),
                      render: (s) => formatCurrency(s.total_taxes),
                    },
                    {
                      label: t("details.discounts"),
                      render: (s) => formatCurrency(s.total_discounts),
                      hidden: (s) => s.total_discounts === 0,
                    },
                  ],
                },
              ]}
            />

            <PaginationTable
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              isLoading={isFetching}
            />
          </>
        )}
      </div>
    </>
  );
}
