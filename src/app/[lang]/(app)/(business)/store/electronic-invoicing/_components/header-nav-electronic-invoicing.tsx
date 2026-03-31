"use client";

import POSNav from "@/components/pos/pos-nav";
import POSHeader from "@/components/pos/pos-header";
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
import {
  IconChecks,
  IconFileInvoice,
  IconFilePencil,
  IconProgress,
  IconSearch,
  IconX,
  IconAlertCircle,
} from "@tabler/icons-react";
import {
  type ElectronicInvoiceStatusFilter,
  useElectronicInvoicingFilters,
} from "@/hooks/pos/use-electronic-invoicing-filters";
import { useTranslation } from "react-i18next";

const ELECTRONIC_STATUS_OPTIONS = [
  {
    value: "all",
    labelKey: "electronicInvoicing.all",
    icon: IconFileInvoice,
  },
  {
    value: "draft",
    labelKey: "electronicInvoicing.draft",
    icon: IconFilePencil,
  },
  {
    value: "submitted",
    labelKey: "electronicInvoicing.submitted",
    icon: IconProgress,
  },
  {
    value: "validated",
    labelKey: "electronicInvoicing.validated",
    icon: IconChecks,
  },
  {
    value: "failed",
    labelKey: "electronicInvoicing.failed",
    icon: IconAlertCircle,
  },
] as const;

export function HeaderNavElectronicInvoicing() {
  const { t } = useTranslation("app-business-nav");
  const { status, search, setSearch, setStatus } =
    useElectronicInvoicingFilters();
  const currentStatus =
    ELECTRONIC_STATUS_OPTIONS.find((option) => option.value === status) ??
    ELECTRONIC_STATUS_OPTIONS[0];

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
            id: "status-filter",
            type: "slot",
            region: "left",
            order: 2,
            component: (
              <Select
                value={status}
                onValueChange={(value) =>
                  setStatus(value as ElectronicInvoiceStatusFilter)
                }
              >
                <SelectTrigger className="h-10! w-full">
                  <div className="flex items-center gap-2 truncate">
                    <currentStatus.icon className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{t(currentStatus.labelKey)}</span>
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {ELECTRONIC_STATUS_OPTIONS.map((option) => {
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
          {
            id: "search-filter",
            type: "slot",
            region: "center",
            order: 1,
            component: (
              <InputGroup className="h-10!">
                <InputGroupAddon align="inline-start">
                  <InputGroupText>
                    <IconSearch className="size-4" />
                  </InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  placeholder={t("search.electronicInvoicing")}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="text-base"
                />
                {search.trim().length > 0 && (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-sm"
                      aria-label={t("actions.clearSearch")}
                      onClick={() => setSearch("")}
                    >
                      <IconX className="size-4" />
                    </InputGroupButton>
                  </InputGroupAddon>
                )}
              </InputGroup>
            ),
          },
        ]}
      />
    </div>
  );
}
