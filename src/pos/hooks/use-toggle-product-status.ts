"use client";

import { useState } from "react";
import { useProductsStore } from "./use-products";
import { toggleProductStatus } from "../actions/update-product";
import { toast } from "sonner";

export function useToggleProductStatus() {
  const [isPending, setIsPending] = useState(false);
  const updateProductSync = useProductsStore(
    (state) => state.updateProductAfterSync,
  );

  const toggleStatus = async (productId: string, currentStatus: string) => {
    setIsPending(true);

    const originalProduct = useProductsStore
      .getState()
      .allProducts.find((p) => p.id === productId);
    if (!originalProduct) return;

    const isActive = currentStatus === "active";
    const newStatus = isActive ? "inactive" : "active";

    updateProductSync(productId, { ...originalProduct, status: newStatus });

    try {
      const { error } = await toggleProductStatus({
        product_id: productId,
        is_active: isActive,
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
