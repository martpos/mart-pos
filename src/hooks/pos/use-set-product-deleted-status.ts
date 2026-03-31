"use client";

import { toast } from "sonner";
import { usePOSSession } from "./use-pos-session";
import { useProductsStore } from "./use-products";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { setProductDeletedStatusAction } from "@/actions/product/update-product";
import { useTranslation } from "react-i18next";
import { useState } from "react";

export function useSetProductDeletedStatus() {
  const { t } = useTranslation("app-store-products");
  const [isPending, setIsPending] = useState(false);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
  const setProductDeletedState = useProductsStore(
    (state) => state.setProductDeletedState,
  );
  const fetchProducts = useProductsStore((state) => state.fetchProducts);

  const setDeletedStatus = async (productId: string, isDeleted: boolean) => {
    setIsPending(true);
    if (!productPermissions.deactivate) {
      toast.error(t("form.errors.noDeletePermission"));
      setIsPending(false);
      return { success: false, error: "forbidden" };
    }

    const originalProduct = useProductsStore
      .getState()
      .allProducts.find((product) => product.id === productId);
    if (!originalProduct) {
      toast.error(t("form.errors.productNotFound"));
      setIsPending(false);
      return { success: false, error: "not_found" };
    }
    if (!currentEmployee?.id) {
      toast.error(t("form.errors.currentEmployeeMissing"));
      setIsPending(false);
      return { success: false, error: "employee_missing" };
    }

    setProductDeletedState(productId, isDeleted);

    try {
      const { error } = await setProductDeletedStatusAction({
        product_id: productId,
        is_deleted: isDeleted,
        employee_id: currentEmployee.id,
      });

      if (error) throw error;

      toast.success(
        isDeleted ? t("form.messages.deleted") : t("form.messages.restored"),
      );
      void fetchProducts(true);
      return { success: true };
    } catch (error: any) {
      setProductDeletedState(productId, originalProduct.is_deleted);
      toast.error(
        error?.message ||
          (isDeleted
            ? t("form.messages.deleteError")
            : t("form.messages.restoreError")),
      );
      return {
        success: false,
        error: error?.message || "unknown_error",
      };
    } finally {
      setIsPending(false);
    }
  };

  return { setDeletedStatus, isPending };
}
