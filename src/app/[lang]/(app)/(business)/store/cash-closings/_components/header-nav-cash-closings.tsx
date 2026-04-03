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
import { POSHeader, POSNav, useCashSessionsFilters } from "@features/pos";
import {
  IconCashRegister,
  IconCircleCheck,
  IconCircleDashed,
  IconSearch,
  IconX,
} from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

const STATUS_OPTIONS = [
  { value: "all", labelKey: "filters.statusAll", icon: IconCashRegister },
  { value: "closed", labelKey: "filters.statusClosed", icon: IconCircleCheck },
  { value: "open", labelKey: "filters.statusOpen", icon: IconCircleDashed },
] as const;

export function HeaderNavCashClosings() {
  const { t } = useTranslation("app-store-cash-closings");
  const { t: tNav } = useTranslation("app-business-nav");
  const { status, search, setFilter } = useCashSessionsFilters();
  const current = STATUS_OPTIONS.find((o) => o.value === status) ?? STATUS_OPTIONS[0];

  return (
    <div className="sticky top-0 z-30">
      <POSHeader
        buttons={[
          {
            title: tNav("actions.goToSell"),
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
                  placeholder={t("filters.searchPlaceholder")}
                  value={search}
                  onChange={(e) => setFilter("search", e.target.value)}
                  className="text-base"
                />
                {search.trim().length > 0 && (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-sm"
                      aria-label={t("filters.clearSearch")}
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
                onValueChange={(v) => setFilter("status", v)}
              >
                <SelectTrigger className="h-10! w-full">
                  <div className="flex items-center gap-2 truncate">
                    <current.icon className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{t(current.labelKey)}</span>
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((option) => {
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
