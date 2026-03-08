"use client";

import POSHeader from "@/components/pos/pos-header";
import { useState } from "react";
import { useStore } from "@/hooks/pos/use-stores";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { CreateEmployeeModal } from "./create-employee-modal";

export function HeaderNavEmployee() {
  const [openCreate, setOpenCreate] = useState(false);
  const storeId = useStore((state) => state.activeStore?.id);
  const { currentEmployee } = usePOSSession();
  const employeePermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).employees;
  const canCreate = Boolean(
    storeId && currentEmployee?.id && employeePermissions.create,
  );

  const buttons = [
    ...(canCreate
      ? [
          {
            title: "Nuevo empleado",
            icon: "IconUserPlus" as const,
            isPrimary: true,
            separatorBefore: true,
            onClick: () => setOpenCreate(true),
          },
        ]
      : []),
    {
      title: "Ir a vender",
      icon: "IconShoppingCart" as const,
      href: "/sell",
    },
  ];

  return (
    <div className="sticky top-0 z-30">
      {canCreate && storeId ? (
        <CreateEmployeeModal
          storeId={storeId}
          open={openCreate}
          onOpenChange={setOpenCreate}
        />
      ) : null}
      <POSHeader buttons={buttons} />
    </div>
  );
}
