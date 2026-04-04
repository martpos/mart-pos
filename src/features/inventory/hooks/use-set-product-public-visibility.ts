"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { usePOSSession, getRolePermissionPolicy } from "@features/pos";
import { setProductPublicVisibilityAction } from "@features/inventory";
import { useProductsStore } from "./use-products";

export function useSetProductPublicVisibility() {
  const { t } = useTranslation("app-store-products");
  const [isPending, setIsPending] = useState(false);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
  const setProductPublicVisibilityState = useProductsStore(
    (state) => state.setProductPublicVisibilityState,
  );

  const setPublicVisibility = async (productId: string, isVisible: boolean) => {
    setIsPending(true);

    if (!productPermissions.update) {
      toast.error(t("form.errors.noUpdatePermission"));
      setIsPending(false);
      return;
    }

    const originalProduct = useProductsStore
      .getState()
      .allProducts.find((p) => p.id === productId);
    if (!originalProduct) {
      toast.error(t("form.errors.productNotFound"));
      setIsPending(false);
      return;
    }
    if (originalProduct.is_deleted) {
      toast.error(t("toggleStatus.deletedProductError"));
      setIsPending(false);
      return;
    }
    if (!currentEmployee?.id) {
      toast.error(t("form.errors.currentEmployeeMissing"));
      setIsPending(false);
      return;
    }

    setProductPublicVisibilityState(productId, isVisible);

    try {
      const { error } = await setProductPublicVisibilityAction({
        product_id: productId,
        is_visible: isVisible,
        employee_id: currentEmployee.id,
      });

      if (error) throw error;

      toast.success(
        isVisible
          ? t("publicVisibility.enabledSuccess")
          : t("publicVisibility.disabledSuccess"),
      );
    } catch (error: any) {
      setProductPublicVisibilityState(productId, originalProduct.is_visible_public ?? false);
      toast.error(
        error?.message || t("publicVisibility.changeError"),
      );
    } finally {
      setIsPending(false);
    }
  };

  return { setPublicVisibility, isPending };
}
