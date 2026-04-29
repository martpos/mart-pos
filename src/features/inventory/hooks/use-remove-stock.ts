"use client";

import { useState } from "react";
import { useProductsStore, Product, findProductInTree } from "./use-products";
import {
  type BatchWithStock,
  removeStockProductAction,
  getBatchesWithStockProduct,
} from "@features/inventory";
import { toast } from "sonner";
import { usePOSSession } from "@features/pos";
import { getRolePermissionPolicy } from "@features/pos";
import { useStoreEnvironment } from "@features/stores";
import {
  formatStockQuantity,
  isValidStockQuantity,
  normalizeStockQuantity,
  resolveStockMovementTarget,
} from "../lib/stock-movement";

export function useRemoveStock() {
  const [isPending, setIsPending] = useState(false);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
  const updateProductSync = useProductsStore(
    (state) => state.updateProductAfterSync,
  );

  const removeStock = async ({
    product,
    qty,
    reason,
    batchId,
  }: {
    product: Product;
    qty: number;
    reason?: string;
    batchId?: string;
  }) => {
    setIsPending(true);
    if (!productPermissions.stockOut) {
      toast.error("No tienes permisos para quitar stock");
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
      on_hand: normalizeStockQuantity(originalProduct.on_hand - normalizedQty),
      updated_at: new Date().toISOString(),
    };

    updateProductSync(target.productId, optimisticProduct);

    try {
      const result = await removeStockProductAction({
        product_id: target.productId,
        store_id: product.store_id,
        environment: useStoreEnvironment.getState().getEnvironment(product.store_id),
        qty: normalizedQty,
        reason: reason?.trim() || undefined,
        batch_id: batchId,
        employee_id: currentEmployee.id,
      });

      if (result.error) throw result.error;

      toast.success(
        `Stock disminuido: -${formatStockQuantity(normalizedQty)} ${target.unitLabel}`,
      );
      return { success: true };
    } catch (error: any) {
      updateProductSync(target.productId, originalProduct);
      const errorMessage = error?.message || "Error desconocido";
      const isAccessDenied =
        String(errorMessage).includes("ACCESS_DENIED_EMPLOYEE_ROLE_STOCK_OUT") ||
        String(errorMessage).includes("ACCESS_DENIED");

      if (isAccessDenied) {
        toast.error("No tienes permisos para quitar stock");
        return { success: false, error };
      }

      toast.error("Error al quitar stock: " + errorMessage);
      return { success: false, error };
    } finally {
      setIsPending(false);
    }
  };

  const fetchBatches = async (product: Product): Promise<BatchWithStock[]> => {
    const target = resolveStockMovementTarget(product);
    const { data, error } = await getBatchesWithStockProduct({
      store_id: product.store_id,
      environment: useStoreEnvironment.getState().getEnvironment(product.store_id),
      product_id: target.productId,
    });
    if (error) {
      console.error("[useRemoveStock.fetchBatches] Failed to load batches", {
        productId: product.id,
        targetProductId: target.productId,
        storeId: product.store_id,
        environment: useStoreEnvironment.getState().getEnvironment(product.store_id),
        error,
      });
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
