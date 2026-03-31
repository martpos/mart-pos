"use client";

import { useState } from "react";
import { useProductsStore } from "./use-products";
import { toggleProductStatus } from "@/actions/product/update-product";
import { toast } from "sonner";
import { usePOSSession } from "./use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { useTranslation } from "react-i18next";

export function useToggleProductStatus() {
  const { t } = useTranslation("app-store-products");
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
    if (originalProduct.is_deleted) {
      toast.error(t("toggleStatus.deletedProductError"));
      setIsPending(false);
      return;
    }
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
      const message = String(error?.message || "");
      if (message.includes("PRODUCT_DELETED")) {
        toast.error(t("toggleStatus.deletedProductError"));
      } else {
        toast.error(
          `${t("toggleStatus.changeErrorPrefix")} ${error?.message || t("toggleStatus.changeErrorFallback")}`,
        );
      }
    } finally {
      setIsPending(false);
    }
  };

  return { toggleStatus, isPending };
}
