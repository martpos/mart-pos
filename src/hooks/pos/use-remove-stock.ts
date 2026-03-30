"use client";

import { useState } from "react";
import { useProductsStore, Product } from "./use-products";
import {
  removeStockProductAction,
  getBatchesWithStockProduct,
} from "@/actions/product/update-product";
import { toast } from "sonner";
import { usePOSSession } from "./use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { useStoreEnvironment } from "./use-store-environment";

export function useRemoveStock() {
  const [isPending, setIsPending] = useState(false);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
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
    if (!productPermissions.stockOut) {
      toast.error("No tienes permisos para quitar stock");
      setIsPending(false);
      return { success: false };
    }

    const originalProduct = useProductsStore
      .getState()
      .allProducts.find((p) => p.id === productId);

    if (!originalProduct) {
      toast.error("Producto no encontrado");
      setIsPending(false);
      return { success: false };
    }
    if (!currentEmployee?.id) {
      toast.error("No se pudo identificar el empleado actual");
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
        environment: useStoreEnvironment.getState().getEnvironment(storeId),
        qty,
        reason,
        batch_id: batchId,
        employee_id: currentEmployee.id,
      });

      if (result.error) throw result.error;

      toast.success(`Stock disminuido: -${qty} unidades`);
      return { success: true };
    } catch (error: any) {
      // Revertir si hay error
      updateProductSync(productId, originalProduct);
      const errorMessage = error?.message || "Error desconocido";
      const isAccessDenied =
        String(errorMessage).includes("ACCESS_DENIED_EMPLOYEE_ROLE_STOCK_OUT") ||
        String(errorMessage).includes("ACCESS_DENIED");

      if (isAccessDenied) {
        toast.error("No tienes permisos para quitar stock");
        return { success: false, error };
      }

      toast.error(
        "Error al quitar stock: " + errorMessage,
      );
      return { success: false, error };
    } finally {
      setIsPending(false);
    }
  };

  const fetchBatches = async (storeId: string, productId: string) => {
    const { data, error } = await getBatchesWithStockProduct({
      store_id: storeId,
      environment: useStoreEnvironment.getState().getEnvironment(storeId),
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
