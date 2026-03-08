"use client";

import { useState } from "react";
import { useProductsStore } from "./use-products";
import { toggleProductStatus } from "@/actions/product/update-product";
import { toast } from "sonner";
import { usePOSSession } from "./use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";

export function useToggleProductStatus() {
  const [isPending, setIsPending] = useState(false);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
  const updateProductSync = useProductsStore(
    (state) => state.updateProductAfterSync,
  );

  const toggleStatus = async (productId: string, currentStatus: string) => {
    setIsPending(true);
    if (!productPermissions.deactivate) {
      toast.error("No tienes permisos para activar o desactivar productos");
      setIsPending(false);
      return;
    }

    const originalProduct = useProductsStore
      .getState()
      .allProducts.find((p) => p.id === productId);
    if (!originalProduct) return;
    if (!currentEmployee?.id) {
      toast.error("No se pudo identificar el empleado actual");
      return;
    }

    const isActive = currentStatus === "active";
    const newStatus = isActive ? "inactive" : "active";

    updateProductSync(productId, { ...originalProduct, status: newStatus });

    try {
      const { error } = await toggleProductStatus({
        product_id: productId,
        is_active: isActive,
        employee_id: currentEmployee.id,
      });

      if (error) throw error;

      toast.success(
        `Producto ${newStatus === "active" ? "activado" : "desactivado"}`,
      );
    } catch (error: any) {
      updateProductSync(productId, originalProduct);
      toast.error("No se pudo cambiar el estado: " + error.message);
    } finally {
      setIsPending(false);
    }
  };

  return { toggleStatus, isPending };
}
