"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import POSNav from "@/components/pos/pos-nav";
import { useSalesFilters } from "@/hooks/pos/use-sales-history";
import POSHeader from "@/components/pos/pos-header";
import { IconSearch, IconX } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

export function HeaderNavSalesHistory() {
  const { t } = useTranslation("app-business-nav");
  const { status, search, setFilter } = useSalesFilters();

  return (
    <div className="sticky top-0 z-30">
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
            id: "search-filter",
            type: "slot",
            region: "center",
            order: 1,
            grow: true,
            component: (
                <InputGroup className="h-10!">
                  <InputGroupAddon align="inline-start">
                    <InputGroupText>
                      <IconSearch className="size-4" />
                    </InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  placeholder={t("search.salesHistory")}
                    value={search}
                    onChange={(event) => setFilter("search", event.target.value)}
                    className="text-base"
                  />
                  {search.trim().length > 0 && (
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton
                        size="icon-sm"
                        aria-label={t("actions.clearSearch")}
                        onClick={() => setFilter("search", "")}
                      >
                        <IconX className="size-4" />
                      </InputGroupButton>
                    </InputGroupAddon>
                  )}
                </InputGroup>
              ),
            },
          {
            id: "select-status",
            type: "slot",
            region: "left",
            order: 2,
            grow: false,
            component: (
              <Select
                value={status}
                onValueChange={(value) => setFilter("status", value)}
              >
                <SelectTrigger className="h-10! w-full">
                  <SelectValue placeholder={t("salesStatus.placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t("salesStatus.all")}
                  </SelectItem>
                  <SelectItem value="completed">
                    {t("salesStatus.completed")}
                  </SelectItem>
                  <SelectItem value="returned">
                    {t("salesStatus.returned")}
                  </SelectItem>
                  <SelectItem value="canceled">
                    {t("salesStatus.canceled")}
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
