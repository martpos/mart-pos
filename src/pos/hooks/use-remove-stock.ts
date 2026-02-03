"use client";

import { useState } from "react";
import { useProductsStore, Product } from "./use-products";
import {
  removeStockProductAction,
  getBatchesWithStockProduct,
} from "../actions/update-product";
import { toast } from "sonner";

export function useRemoveStock() {
  const [isPending, setIsPending] = useState(false);
  const updateProductSync = useProductsStore(
    (state) => state.updateProductAfterSync,
  );

  const removeStock = async ({
    productId,
    storeId,
    qty,
    reason,
    batchId,
  }: {
    productId: string;
    storeId: string;
    qty: number;
    reason: string;
    batchId?: string;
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

    // Actualización optimista en la UI
    const optimisticProduct: Product = {
      ...originalProduct,
      on_hand: originalProduct.on_hand - qty,
      updated_at: new Date().toISOString(),
    };

    updateProductSync(productId, optimisticProduct);

    try {
      const result = await removeStockProductAction({
        product_id: productId,
        store_id: storeId,
        qty,
        reason,
        batch_id: batchId,
      });

      if (result.error) throw result.error;

      toast.success(`Stock disminuido: -${qty} unidades`);
      return { success: true };
    } catch (error: any) {
      // Revertir si hay error
      updateProductSync(productId, originalProduct);
      toast.error(
        "Error al quitar stock: " + (error.message || "Error desconocido"),
      );
      return { success: false, error };
    } finally {
      setIsPending(false);
    }
  };

  const fetchBatches = async (storeId: string, productId: string) => {
    const { data, error } = await getBatchesWithStockProduct({
      store_id: storeId,
      product_id: productId,
    });
    if (error) {
      toast.error("Error al cargar lotes");
      return [];
    }
    return data || [];
  };

  return {
    removeStock,
    fetchBatches,
    isPending,
  };
}
