"use client";

import { useCallback, useState } from "react";
import { usePOSSession, getRolePermissionPolicy } from "@features/pos";
import { restoreVariantChildAction } from "../actions/restore-variant-child";

export function useRestoreVariantChild() {
  const [isRestoring, setIsRestoring] = useState(false);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).products;

  const restoreVariantChild = useCallback(
    async (productId: string, childId: string) => {
      setIsRestoring(true);

      try {
        if (!productPermissions.deactivate) {
          return { success: false, error: "Sin permisos para restaurar" };
        }

        if (!currentEmployee?.id) {
          return { success: false, error: "Empleado no disponible" };
        }

        const { error } = await restoreVariantChildAction({
          product_id: productId,
          child_id: childId,
          employee_id: currentEmployee.id,
        });

        if (error) throw error;

        return { success: true };
      } catch (error: any) {
        return { success: false, error: error?.message || "Error al restaurar" };
      } finally {
        setIsRestoring(false);
      }
    },
    [currentEmployee?.id, productPermissions.deactivate],
  );

  return { restoreVariantChild, isRestoring };
}
