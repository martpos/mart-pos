"use client";

import { useState, useCallback } from "react";
import { useProductsStore, Product } from "./use-products";
import {
  updateProductAction,
  removeImageProductAction,
} from "@/actions/product/update-product";
import { usePOSSession } from "./use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import type { ProductTaxSubmitPayload } from "@/lib/product-tax/product-tax";

export function useUpdateProduct() {
  const [isUpdating, setIsUpdating] = useState(false);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
  const updateProductSync = useProductsStore(
    (state) => state.updateProductAfterSync,
  );

  const isProductObject = (value: unknown): value is Partial<Product> =>
    typeof value === "object" && value !== null;

  const updateProduct = useCallback(
    async (
      productId: string,
      values: any & ProductTaxSubmitPayload,
      imageFile: File | null,
      imageWasRemoved: boolean,
    ) => {
      setIsUpdating(true);

      const originalProduct = useProductsStore
        .getState()
        .allProducts.find((p) => p.id === productId);
      if (!originalProduct)
        return { success: false, error: "Producto no encontrado" };
      if (!productPermissions.update) {
        return {
          success: false,
          error: "No tienes permisos para editar productos",
        };
      }
      if (!currentEmployee?.id) {
        return { success: false, error: "Empleado actual no disponible" };
      }

      // Lógica de URL temporal
      let tempImageUrl = imageWasRemoved ? "" : originalProduct.image_url;
      if (imageFile) {
        tempImageUrl = URL.createObjectURL(imageFile);
      }

      // 1. Update Optimista
      const optimisticProduct: Product = {
        ...originalProduct,
        name: values.name,
        price: Number(values.price) || 0,
        secondary_price: values.price_2 ? Number(values.price_2) : null,
        tertiary_price: values.price_3 ? Number(values.price_3) : null,
        cost_price: values.cost_price ? Number(values.cost_price) : null,
        barcode: values.barcode,
        sku: values.sku,
        tax:
          values.tax_rate_preview !== undefined
            ? Number(values.tax_rate_preview)
            : originalProduct.tax,
        tax_code: values.tax_code ?? originalProduct.tax_code ?? null,
        tax_type: values.tax_type ?? originalProduct.tax_type ?? null,
        tax_rate:
          values.tax_rate_preview !== undefined
            ? Number(values.tax_rate_preview)
            : originalProduct.tax_rate ?? originalProduct.tax,
        image_url: tempImageUrl,
        updated_at: new Date().toISOString(),
      };
      updateProductSync(productId, optimisticProduct);

      try {
        if (imageWasRemoved && !imageFile && originalProduct.image_url) {
          await removeImageProductAction({
            product_id: productId,
            image_url: originalProduct.image_url,
          });
        }

        const toNullable = (val: any) => {
          if (val === "" || val === undefined || val === null) return null;
          return val;
        };

        const cleanBarcode =
          values.barcode?.trim() === "" ? null : values.barcode;
        const cleanSku = values.sku?.trim() === "" ? null : values.sku;

        const response = await updateProductAction({
          ...values,
          id: productId,
          image_file: imageFile,
          store_id: originalProduct.store_id,
          employee_id: currentEmployee.id,
          name: values.name,
          price: values.price,
          barcode: cleanBarcode,
          sku: cleanSku,
          secondary_price: toNullable(values.price_2),
          tertiary_price: toNullable(values.price_3),
          cost_price: productPermissions.viewCost
            ? toNullable(values.cost_price)
            : toNullable(originalProduct.cost_price),
          tax_code: values.tax_code,
          tax_type: values.tax_type,
          tax_rate_manual:
            values.tax_rate_manual !== undefined
              ? toNullable(values.tax_rate_manual)
              : null,
        });

        const serverData = Array.isArray(response.data)
          ? response.data[0]
          : response.data;
        const hasPersistedProduct = Boolean(
          serverData &&
            typeof serverData === "object" &&
            "id" in serverData &&
            serverData.id,
        );

        const serverPatch = isProductObject(serverData) ? serverData : {};
        const finalProduct: Product = {
          ...originalProduct,
          ...optimisticProduct,
          ...serverPatch,
          // Never lose local stock when RPC returns partial payload
          on_hand:
            typeof serverPatch.on_hand === "number"
              ? serverPatch.on_hand
              : originalProduct.on_hand,
          image_url:
            imageFile && response?.error
              ? (serverPatch.image_url ?? originalProduct.image_url)
              : imageFile
                ? tempImageUrl
                : (serverPatch.image_url ?? optimisticProduct.image_url),
        };

        if (response?.error && hasPersistedProduct) {
          updateProductSync(productId, finalProduct);
          void useProductsStore.getState().fetchProducts(true);
          return {
            success: true,
            warning: response.error.message || "La imagen no se pudo subir",
          };
        }

        if (response?.error) throw response.error;

        updateProductSync(productId, finalProduct);
        // Reconcile any server-side stock/derived fields after local optimistic merge
        void useProductsStore.getState().fetchProducts(true);

        return { success: true };
      } catch (error: any) {
        updateProductSync(productId, originalProduct);
        return { success: false, error: error.message || "Error" };
      } finally {
        setIsUpdating(false);
      }
    },
    [currentEmployee?.id, productPermissions.update, productPermissions.viewCost, updateProductSync],
  );

  return { updateProduct, isUpdating };
}
