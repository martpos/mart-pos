"use client";

import { useState, useCallback } from "react";
import { useProductsStore, Product } from "./use-products";
import {
  updateProductAction,
  removeImageProductAction,
} from "../actions/product/update-product";
import { usePOSSession } from "./use-pos-session";

export function useUpdateProduct() {
  const [isUpdating, setIsUpdating] = useState(false);
  const { currentEmployee } = usePOSSession();
  const updateProductSync = useProductsStore(
    (state) => state.updateProductAfterSync,
  );

  const updateProduct = useCallback(
    async (
      productId: string,
      values: any,
      imageFile: File | null,
      imageWasRemoved: boolean,
    ) => {
      setIsUpdating(true);

      const originalProduct = useProductsStore
        .getState()
        .allProducts.find((p) => p.id === productId);
      if (!originalProduct)
        return { success: false, error: "Producto no encontrado" };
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
          values.tax !== undefined ? Number(values.tax) : originalProduct.tax,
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
          cost_price: toNullable(values.cost_price),
          tax: values.tax ?? 0,
        });

        if (response?.error) throw response.error;

        const serverData = Array.isArray(response.data)
          ? response.data[0]
          : response.data;

        const finalProduct = {
          ...serverData,
          image_url: imageFile ? tempImageUrl : serverData.image_url,
        };

        updateProductSync(productId, finalProduct);

        return { success: true };
      } catch (error: any) {
        updateProductSync(productId, originalProduct);
        return { success: false, error: error.message || "Error" };
      } finally {
        setIsUpdating(false);
      }
    },
    [currentEmployee?.id, updateProductSync],
  );

  return { updateProduct, isUpdating };
}
