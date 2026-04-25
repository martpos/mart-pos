"use client";

import { useState } from "react";
import { toast } from "sonner";
import { usePOSSession, getRolePermissionPolicy } from "@features/pos";
import { useProductsStore } from "./use-products";
import { setVariantChildActiveStatusAction } from "../actions/set-variant-child-active-status";

export function useToggleVariantChildStatus() {
  const [isPending, setIsPending] = useState(false);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).products;
  const updateProductSync = useProductsStore((state) => state.updateProductAfterSync);

  const toggleVariantChildStatus = async ({
    parentId,
    childId,
    currentStatus,
  }: {
    parentId: string;
    childId: string;
    currentStatus: string;
  }) => {
    setIsPending(true);

    try {
      if (!productPermissions.deactivate) {
        return { success: false, error: "Sin permisos para activar o desactivar productos" };
      }

      if (!currentEmployee?.id) {
        return { success: false, error: "No se pudo identificar el empleado actual" };
      }

      const originalChild = useProductsStore
        .getState()
        .allProducts
        .flatMap((product) => product.variant_children ?? [])
        .find((child) => child.id === childId);

      if (!originalChild) {
        return { success: false, error: "Variante no encontrada" };
      }

      if (originalChild.is_deleted) {
        return { success: false, error: "No puedes cambiar el estado de una variante eliminada" };
      }

      const nextStatus = currentStatus === "active" ? "inactive" : "active";
      updateProductSync(childId, { ...originalChild, status: nextStatus });

      const { error } = await setVariantChildActiveStatusAction({
        product_id: parentId,
        child_id: childId,
        is_active: nextStatus === "active",
        employee_id: currentEmployee.id,
      });

      if (error) throw error;

      toast.success(`Variante ${nextStatus === "active" ? "activada" : "desactivada"}`);
      void useProductsStore.getState().fetchProducts(true);
      return { success: true };
    } catch (error: any) {
      const originalChild = useProductsStore
        .getState()
        .allProducts
        .flatMap((product) => product.variant_children ?? [])
        .find((child) => child.id === childId);

      if (originalChild) {
        updateProductSync(childId, originalChild);
      }

      const message = error?.message || "Error al cambiar estado";
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setIsPending(false);
    }
  };

  return { toggleVariantChildStatus, isPending };
}
