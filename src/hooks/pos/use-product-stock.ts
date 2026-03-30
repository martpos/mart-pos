"use client";

import { useState } from "react";
import { useProductsStore, Product } from "./use-products";
import { toast } from "sonner";
import { usePOSStockSync } from "./use-pos-stock-sync";
import { usePOSSession } from "./use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";

export function useProductStock() {
  const [isPending, setIsPending] = useState(false);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
  const updateProductSync = useProductsStore(
    (state) => state.updateProductAfterSync,
  );
  const addPending = usePOSStockSync((state) => state.addPending);
  const syncPending = usePOSStockSync((state) => state.syncPending);
  const removePending = usePOSStockSync((state) => state.removePending);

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
    if (!productPermissions.stockIn) {
      toast.error("No tienes permisos para agregar stock");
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
        employeeId: currentEmployee.id,
        qty,
        cost,
        expirationDate,
      });

      // Intenta sincronizar inmediatamente para capturar errores de permisos
      // y revertir el optimista en este flujo.
      await syncPending(originalProduct.store_id, productId);

      const pendingItem = usePOSStockSync
        .getState()
        .pending.find((p) => p.id === pendingId);

      // Si ya no existe en cola, se sincronizó correctamente.
      if (!pendingItem) {
        toast.success(`Stock agregado: +${qty} unidades`);
        return { success: true, pendingId };
      }

      if (pendingItem.status === "failed") {
        const errorMessage = pendingItem.error || "sync_failed";
        const isAccessDenied =
          errorMessage.includes("ACCESS_DENIED_EMPLOYEE_ROLE_STOCK_IN") ||
          errorMessage.includes("ACCESS_DENIED");

        if (isAccessDenied) {
          updateProductSync(productId, originalProduct);
          removePending(pendingId);
          toast.error("No tienes permisos para agregar stock");
          return { success: false, error: { message: errorMessage } };
        }
      }

      // Si sigue pending/failed por conectividad u otro motivo, se mantiene en cola.
      toast.success(`Stock en cola: +${qty} unidades`);
      return { success: true, pendingId };
    } catch (error: any) {
      updateProductSync(productId, originalProduct);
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
