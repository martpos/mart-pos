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
} from "@/components/ui/select";
import POSNav from "@/components/pos/pos-nav";
import { useSalesFilters } from "@/hooks/pos/use-sales-history";
import POSHeader from "@/components/pos/pos-header";
import {
  IconCheck,
  IconSearch,
  IconShoppingBag,
  IconX,
  IconCircleX,
  IconArrowBackUp,
} from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

const SALES_STATUS_OPTIONS = [
  {
    value: "all",
    labelKey: "salesStatus.all",
    icon: IconShoppingBag,
  },
  {
    value: "completed",
    labelKey: "salesStatus.completed",
    icon: IconCheck,
  },
  {
    value: "returned",
    labelKey: "salesStatus.returned",
    icon: IconArrowBackUp,
  },
  {
    value: "canceled",
    labelKey: "salesStatus.canceled",
    icon: IconCircleX,
  },
] as const;

export function HeaderNavSalesHistory() {
  const { t } = useTranslation("app-business-nav");
  const { status, search, setFilter } = useSalesFilters();
  const currentStatus =
    SALES_STATUS_OPTIONS.find((option) => option.value === status) ??
    SALES_STATUS_OPTIONS[0];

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
                  <div className="flex items-center gap-2 truncate">
                    <currentStatus.icon className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{t(currentStatus.labelKey)}</span>
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {SALES_STATUS_OPTIONS.map((option) => {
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
