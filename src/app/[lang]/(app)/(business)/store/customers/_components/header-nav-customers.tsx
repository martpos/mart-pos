"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { useStore } from "@/hooks/pos/use-stores";
import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";
import { useCustomerSearchStore } from "@/hooks/pos/use-customer-search-store";
import POSNav from "@/components/pos/pos-nav";
import POSHeader from "@/components/pos/pos-header";
import { CustomerFormSheet } from "@/components/pos/customers/customer-form-sheet";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { supportsElectronicInvoicingByCountry } from "@/lib/fiscal/country-availability";
import { usePlanLimit } from "@/hooks/use-plan-limits";
import { IconSearch } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export function HeaderNavCustomers() {
  const { t } = useTranslation("app-business-nav");
  const [openCreate, setOpenCreate] = useState(false);
  const queryClient = useQueryClient();
  const searchValue = useCustomerSearchStore((state) => state.search);
  const setSearch = useCustomerSearchStore((state) => state.setSearch);
  const storeId = useStore((state) => state.activeStore?.id);
  const { environment } = useActiveStoreEnvironment(storeId);
  const storeCountry = useStore((state) => state.activeStore?.country);
  const { currentEmployee } = usePOSSession();
  const customerPermissions = getRolePermissionPolicy(currentEmployee?.role).customers;
  const customerLimit = usePlanLimit("customers");

  const customerSearchInput = useMemo(
    () => (
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <IconSearch className="size-4" />
        </InputGroupAddon>
        <InputGroupInput
          placeholder={t("search.customers")}
          value={searchValue}
          onChange={(event) => setSearch(event.target.value)}
        />
      </InputGroup>
    ),
    [searchValue, setSearch, t],
  );

  const canCreate = Boolean(
    storeId && currentEmployee?.id && customerPermissions.create,
  );
  const canUseElectronicInvoicing =
    supportsElectronicInvoicingByCountry(storeCountry);

  const headerButtons = [
    ...(canCreate
      ? [
          {
            title: t("actions.createCustomer"),
            icon: "IconUserPlus" as const,
            isPrimary: true,
            separatorBefore: true,
            onClick: () => {
              if (customerLimit.hasLimit && customerLimit.reached) {
                toast.error(
                  t("limits.customersReached", {
                    used: customerLimit.used,
                    limit: customerLimit.limit,
                  }),
                );
                return;
              }
              setOpenCreate(true);
            },
          },
        ]
      : []),
    {
      title: t("actions.goToSell"),
      icon: "IconShoppingCart" as const,
      href: "/sell",
    },
  ];

  return (
    <div className="sticky top-0 z-30">
      {canCreate && (
        <CustomerFormSheet
          open={openCreate}
          onOpenChange={setOpenCreate}
          storeId={storeId!}
          actorEmployeeId={currentEmployee!.id}
          allowFiscalFields={canUseElectronicInvoicing}
          defaultCountryCode={storeCountry ?? "CO"}
          onCompleted={() => {
            queryClient.invalidateQueries({
              queryKey: ["store-customers", storeId, environment],
            });
          }}
        />
      )}

      <POSHeader
        buttons={headerButtons}
      />

      <POSNav
        items={[
          {
            id: "customer-search",
            type: "slot",
            region: "left",
            order: 1,
            grow: true,
            component: customerSearchInput,
          },
        ]}
      />
    </div>
  );
}
