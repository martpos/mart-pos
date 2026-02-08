"use client";

import { useState } from "react";
import { useProductsStore, Product } from "./use-products";
import { toast } from "sonner";
import { usePOSStockSync } from "./use-pos-stock-sync";

export function useProductStock() {
  const [isPending, setIsPending] = useState(false);
  const updateProductSync = useProductsStore(
    (state) => state.updateProductAfterSync,
  );
  const addPending = usePOSStockSync((state) => state.addPending);
  const syncPending = usePOSStockSync((state) => state.syncPending);

  const addStock = async ({
    productId,
    qty,
    cost,
    expirationDate = null,
  }: {
    productId: string;
    qty: number;
    cost: number;
    expirationDate?: string | null;
  }) => {
    setIsPending(true);

    const originalProduct = useProductsStore
      .getState()
      .allProducts.find((p) => p.id === productId);

    if (!originalProduct) {
      toast.error("Producto no encontrado");
      setIsPending(false);
      return { success: false };
    }

    const optimisticProduct: Product = {
      ...originalProduct,
      on_hand: originalProduct.on_hand + qty,
      updated_at: new Date().toISOString(),
    };

    updateProductSync(productId, optimisticProduct);

    try {
      const pendingId = addPending({
        productId,
        storeId: originalProduct.store_id,
        qty,
        cost,
        expirationDate,
      });

      // Sync in background without blocking the sale flow
      syncPending(productId);

      toast.success(`Stock en cola: +${qty} unidades`);
      return { success: true, pendingId };
    } catch (error: any) {
      toast.error(
        "No se pudo encolar el stock: " +
          (error.message || "Error desconocido"),
      );
      return { success: false, error };
    } finally {
      setIsPending(false);
    }
  };

  return {
    addStock,
    isPending,
  };
}
