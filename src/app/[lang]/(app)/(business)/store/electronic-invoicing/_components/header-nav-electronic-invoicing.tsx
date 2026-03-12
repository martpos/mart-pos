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
  SelectValue,
} from "@/components/ui/select";
import { IconSearch, IconX } from "@tabler/icons-react";
import {
  type ElectronicInvoiceStatusFilter,
  useElectronicInvoicingFilters,
} from "@/hooks/pos/use-electronic-invoicing-filters";
import { useTranslation } from "react-i18next";

export function HeaderNavElectronicInvoicing() {
  const { t } = useTranslation("app-business-nav");
  const { status, search, setSearch, setStatus } =
    useElectronicInvoicingFilters();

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
                  <SelectValue placeholder={t("electronicInvoicing.status")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t("electronicInvoicing.all")}
                  </SelectItem>
                  <SelectItem value="draft">
                    {t("electronicInvoicing.draft")}
                  </SelectItem>
                  <SelectItem value="submitted">
                    {t("electronicInvoicing.submitted")}
                  </SelectItem>
                  <SelectItem value="validated">
                    {t("electronicInvoicing.validated")}
                  </SelectItem>
                  <SelectItem value="failed">
                    {t("electronicInvoicing.failed")}
                  </SelectItem>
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
