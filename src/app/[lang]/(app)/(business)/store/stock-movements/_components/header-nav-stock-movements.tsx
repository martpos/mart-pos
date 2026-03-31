"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import POSNav from "@/components/pos/pos-nav";
import { useStockFilters } from "@/hooks/pos/use-stock-movements";
import POSHeader from "@/components/pos/pos-header";
import { useTranslation } from "react-i18next";
import {
  IconArrowsTransferUpDown,
  IconArrowDown,
  IconArrowUp,
  IconAdjustmentsHorizontal,
} from "@tabler/icons-react";

const STOCK_TYPE_OPTIONS = [
  {
    value: "all",
    labelKey: "stock.all",
    icon: IconArrowsTransferUpDown,
  },
  {
    value: "in",
    labelKey: "stock.entry",
    icon: IconArrowUp,
  },
  {
    value: "out",
    labelKey: "stock.exit",
    icon: IconArrowDown,
  },
  {
    value: "adjust",
    labelKey: "stock.adjustment",
    icon: IconAdjustmentsHorizontal,
  },
] as const;

export function HeaderNavStock() {
  const { t } = useTranslation("app-business-nav");
  const { type, setFilter } = useStockFilters();
  const currentType =
    STOCK_TYPE_OPTIONS.find((option) => option.value === type) ??
    STOCK_TYPE_OPTIONS[0];

  return (
    <div className="sticky top-0 z-30 bg-background">
      <POSHeader
        buttons={[
          {
            title: t("actions.goToSell"),
            icon: "IconShoppingCart",
            href: "/sell",
            isPrimary: true,
          },
        ]}
      />

      <POSNav
        items={[
          {
            id: "type-filter-slot",
            type: "slot",
            region: "right",
            order: 2,
            component: (
              <Select
                value={type}
                onValueChange={(val) => setFilter("type", val as any)}
              >
                <SelectTrigger className="h-10! w-full">
                  <div className="flex items-center gap-2 truncate">
                    <currentType.icon className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{t(currentType.labelKey)}</span>
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {STOCK_TYPE_OPTIONS.map((option) => {
                    const Icon = option.icon;

                    return (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <Icon className="size-4 shrink-0 text-muted-foreground" />
                          <span>{t(option.labelKey)}</span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            ),
          },
        ]}
      />
    </div>
  );
}
