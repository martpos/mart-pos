"use client";

import { useState } from "react";
import { useProductsStore, Product, findProductInTree } from "./use-products";
import { toast } from "sonner";
import { usePOSStockSync } from "./use-pos-stock-sync";
import { usePOSSession, getRolePermissionPolicy, normalizePOSRole } from "@features/pos";
import {
  formatStockQuantity,
  getMaxStockInQtyForRole,
  isValidStockQuantity,
  normalizeStockQuantity,
  resolveStockMovementTarget,
} from "../lib/stock-movement";

export function useProductStock() {
  const [isPending, setIsPending] = useState(false);
  const { currentEmployee } = usePOSSession();
  const actorRole = normalizePOSRole(currentEmployee?.role);
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
  const updateProductSync = useProductsStore(
    (state) => state.updateProductAfterSync,
  );
  const addPending = usePOSStockSync((state) => state.addPending);
  const syncPending = usePOSStockSync((state) => state.syncPending);
  const removePending = usePOSStockSync((state) => state.removePending);

  const addStock = async ({
    product,
    qty,
    cost,
    expirationDate = null,
  }: {
    product: Product;
    qty: number;
    cost?: number | null;
    expirationDate?: string | null;
  }) => {
    setIsPending(true);

    if (!productPermissions.stockIn) {
      toast.error("No tienes permisos para agregar stock");
      setIsPending(false);
      return { success: false };
    }

    if (!product.tracks_inventory) {
      toast.error("Este producto no maneja inventario");
      setIsPending(false);
      return { success: false };
    }

    if (!isValidStockQuantity(qty)) {
      toast.error("La cantidad debe ser mayor a 0 y tener máximo 3 decimales");
      setIsPending(false);
      return { success: false };
    }

    const target = resolveStockMovementTarget(product);
    const normalizedQty = normalizeStockQuantity(qty);
    const maxQty = getMaxStockInQtyForRole(actorRole);

    if (normalizedQty > maxQty) {
      toast.error(
        `Tu rol solo puede agregar hasta ${formatStockQuantity(maxQty)} ${target.unitLabel} por operación`,
      );
      setIsPending(false);
      return { success: false };
    }

    const originalProduct = findProductInTree(
      useProductsStore.getState().allProducts,
      target.productId,
    );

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
      on_hand: normalizeStockQuantity(originalProduct.on_hand + normalizedQty),
      updated_at: new Date().toISOString(),
    };

    updateProductSync(target.productId, optimisticProduct);

    try {
      const pendingId = addPending({
        productId: target.productId,
        storeId: originalProduct.store_id,
        employeeId: currentEmployee.id,
        qty: normalizedQty,
        cost: cost ?? null,
        expirationDate,
      });

      await syncPending(originalProduct.store_id, target.productId);

      const pendingItem = usePOSStockSync
        .getState()
        .pending.find((p) => p.id === pendingId);

      const qtyLabel = `${formatStockQuantity(normalizedQty)} ${target.unitLabel}`;

      if (!pendingItem) {
        toast.success(`Stock agregado: +${qtyLabel}`);
        return { success: true, pendingId };
      }

      if (pendingItem.status === "failed") {
        const errorMessage = pendingItem.error || "sync_failed";
        const isAccessDenied =
          errorMessage.includes("ACCESS_DENIED_EMPLOYEE_ROLE_STOCK_IN") ||
          errorMessage.includes("ACCESS_DENIED");

        if (isAccessDenied) {
          updateProductSync(target.productId, originalProduct);
          removePending(pendingId);
          toast.error("No tienes permisos para agregar stock");
          return { success: false, error: { message: errorMessage } };
        }
      }

      toast.success(`Stock en cola: +${qtyLabel}`);
      return { success: true, pendingId };
    } catch (error: any) {
      updateProductSync(target.productId, originalProduct);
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
