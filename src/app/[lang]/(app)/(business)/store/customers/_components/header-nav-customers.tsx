"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { usePOSSession } from "@/pos/hooks/use-pos-session";
import { useStore } from "@/pos/hooks/use-stores";
import POSNav from "@/pos/components/pos-nav";
import POSHeader from "@/pos/components/pos-header";
import { CustomerFormSheet } from "@/pos/components/customers/customer-form-sheet";
import { IconSearch } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

export function HeaderNavCustomers() {
  const [openCreate, setOpenCreate] = useState(false);
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const storeId = useStore((state) => state.activeStore?.id);
  const { currentEmployee } = usePOSSession();

  const searchValue = searchParams.get("q") ?? "";

  const customerSearchInput = useMemo(
    () => (
      <InputGroup>
        <InputGroupInput
          placeholder="Buscar por nombre, teléfono, email o documento"
          value={searchValue}
          onChange={(event) => {
            const value = event.target.value;
            const params = new URLSearchParams(searchParams.toString());

            if (value.trim()) {
              params.set("q", value);
            } else {
              params.delete("q");
            }

            const nextQuery = params.toString();
            router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname);
          }}
        />
        <InputGroupAddon align="inline-end">
          <IconSearch className="size-4" />
        </InputGroupAddon>
      </InputGroup>
    ),
    [pathname, router, searchParams, searchValue],
  );

  const canCreate = Boolean(storeId && currentEmployee?.id);

  return (
    <div className="sticky top-0 z-30">
      {canCreate && (
        <CustomerFormSheet
          open={openCreate}
          onOpenChange={setOpenCreate}
          storeId={storeId!}
          actorEmployeeId={currentEmployee!.id}
          onCompleted={() => {
            queryClient.invalidateQueries({ queryKey: ["store-customers", storeId] });
          }}
        />
      )}

      <POSHeader
        buttons={[
          {
            title: "Crear cliente",
            icon: "IconUserPlus",
            isPrimary: true,
            separatorBefore: true,
            onClick: () => setOpenCreate(true),
          },
          {
            title: "Ir a vender",
            icon: "IconShoppingCart",
            href: "/sell",
          },
        ]}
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
