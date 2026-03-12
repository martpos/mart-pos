"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import POSNav from "@/components/pos/pos-nav";
import { useStockFilters } from "@/hooks/pos/use-stock-movements";
import POSHeader from "@/components/pos/pos-header";
import { useTranslation } from "react-i18next";

export function HeaderNavStock() {
  const { t } = useTranslation("app-business-nav");
  const { type, setFilter } = useStockFilters();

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
                  <SelectValue placeholder={t("stock.placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("stock.all")}</SelectItem>
                  <SelectItem value="in">{t("stock.entry")}</SelectItem>
                  <SelectItem value="out">{t("stock.exit")}</SelectItem>
                  <SelectItem value="adjust">
                    {t("stock.adjustment")}
                  </SelectItem>
                </SelectContent>
              </Select>
            ),
          },
        ]}
      />
    </div>
  );
}
