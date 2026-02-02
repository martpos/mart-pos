"use client";

import { useState } from "react";
import { useProductsStore, Product } from "./use-products";
import { addStockAction } from "../actions/update-product";
import { toast } from "sonner";

export function useProductStock() {
  const [isPending, setIsPending] = useState(false);
  const updateProductSync = useProductsStore(
    (state) => state.updateProductAfterSync,
  );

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
      const result = await addStockAction({
        product_id: productId,
        store_id: originalProduct.store_id,
        qty,
        cost,
        has_expiration: !!expirationDate,
        expiration_date: expirationDate,
      });

      if (result.error) throw result.error;

      toast.success(`Stock actualizado: +${qty} unidades`);
      return { success: true };
    } catch (error: any) {
      // 4. Revertir en caso de error
      updateProductSync(productId, originalProduct);
      toast.error(
        "Error al actualizar stock: " + (error.message || "Error desconocido"),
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
