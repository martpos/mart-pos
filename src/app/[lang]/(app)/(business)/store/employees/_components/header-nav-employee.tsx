"use client";

import { POSHeader } from "@features/pos";
import { useState } from "react";
import { useStore } from "@features/stores";
import { usePOSSession } from "@features/pos";
import { getRolePermissionPolicy } from "@features/pos";
import { CreateEmployeeModal } from "./create-employee-modal";
import { usePlanLimit } from "@features/billing";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useActiveStoreEnvironment } from "@features/stores";

export function HeaderNavEmployee() {
  const { t } = useTranslation("app-business-nav");
  const [openCreate, setOpenCreate] = useState(false);
  const storeId = useStore((state) => state.activeStore?.id);
  const { environment } = useActiveStoreEnvironment(storeId);
  const { currentEmployee } = usePOSSession();
  const employeeLimit = usePlanLimit("employees");
  const employeePermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).employees;
  const canCreate = Boolean(
    storeId &&
      currentEmployee?.id &&
      employeePermissions.create &&
      environment !== "sandbox",
  );

  const showEmployeeLimitReachedToast = () => {
    if (!employeeLimit.hasLimit || !employeeLimit.reached) return;
    toast.error(
      t("limits.employeesReached", {
        used: employeeLimit.used,
        limit: employeeLimit.limit,
      }),
    );
  };

  const buttons = [
    ...(canCreate
      ? [
          {
            title: t("actions.newEmployee"),
            icon: "IconUserPlus" as const,
            isPrimary: true,
            separatorBefore: true,
            onClick: () => {
              if (employeeLimit.hasLimit && employeeLimit.reached) {
                showEmployeeLimitReachedToast();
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
