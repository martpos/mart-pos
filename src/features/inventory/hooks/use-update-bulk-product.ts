"use client";

import { useCallback, useState } from "react";
import { useProductsStore, type Product } from "./use-products";
import {
  updateBulkProductAction,
  type UpdateBulkProductProps,
} from "../actions/update-bulk-product";
import { usePOSSession } from "@features/pos";
import { getRolePermissionPolicy } from "@features/pos";
import type { ProductTaxSubmitPayload } from "@/lib/product-tax/product-tax";
import { normalizeMeasureUnitCode } from "../lib/product-types";
import {
  removeProductImageFile,
  uploadProductImageFile,
} from "../lib/product-image-storage";

type UpdateBulkPayload = Omit<
  UpdateBulkProductProps,
  "product_id" | "employee_id"
> &
  Partial<ProductTaxSubmitPayload>;

export function useUpdateBulkProduct() {
  const [isUpdating, setIsUpdating] = useState(false);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).products;
  const updateProductSync = useProductsStore((s) => s.updateProductAfterSync);

  const updateBulkProduct = useCallback(
    async (
      productId: string,
      values: UpdateBulkPayload,
      imageFile?: File | null,
      imageWasRemoved?: boolean,
    ) => {
      setIsUpdating(true);

      const originalProduct = useProductsStore
        .getState()
        .allProducts.find((p) => p.id === productId);

      if (!originalProduct)
        return { success: false, error: "Producto no encontrado" };
      if (!productPermissions.update)
        return { success: false, error: "Sin permisos para editar" };
      if (!currentEmployee?.id)
        return { success: false, error: "Empleado no disponible" };

      const optimisticBulkConfig = originalProduct.bulk_config
        ? {
            ...originalProduct.bulk_config,
            quantity_step: values.quantity_step,
            min_quantity: values.min_quantity,
            allows_fraction: values.allows_fraction,
            measure_unit_code: normalizeMeasureUnitCode(
              values.measure_unit_code ??
                originalProduct.bulk_config.measure_unit_code,
            ),
            stock_unit_factor: values.stock_unit_factor ?? 1,
          }
        : null;

      const optimisticProduct: Product = {
        ...originalProduct,
        name: values.name,
        price: values.price,
        secondary_price: values.secondary_price ?? null,
        tertiary_price: values.tertiary_price ?? null,
        cost_price: values.cost_price ?? null,
        barcode: values.barcode ?? originalProduct.barcode,
        sku: values.sku ?? originalProduct.sku,
        description:
          values.description !== undefined
            ? values.description
            : originalProduct.description ?? null,
        image_url:
          imageFile
            ? URL.createObjectURL(imageFile)
            : imageWasRemoved
              ? ""
              : (values.image_url ?? originalProduct.image_url),
        inventory_unit_label: values.inventory_unit_label,
        tax_code: values.tax_code ?? originalProduct.tax_code ?? null,
        tax_type: values.tax_type ?? originalProduct.tax_type ?? null,
        bulk_config: optimisticBulkConfig,
        updated_at: new Date().toISOString(),
      };
      updateProductSync(productId, optimisticProduct);

      try {
        let resolvedImageUrl =
          values.image_url !== undefined ? values.image_url : originalProduct.image_url;

        if (imageWasRemoved && !imageFile && originalProduct.image_url) {
          await removeProductImageFile(originalProduct.image_url);
          resolvedImageUrl = null;
        }

        if (imageFile) {
          resolvedImageUrl = await uploadProductImageFile({
            storeId: originalProduct.store_id,
            targetId: productId,
            imageFile,
          });
        }

        const response = await updateBulkProductAction({
          product_id: productId,
          employee_id: currentEmployee.id,
          name: values.name,
          sku: values.sku,
          price: values.price,
          secondary_price: values.secondary_price,
          tertiary_price: values.tertiary_price,
          cost_price: productPermissions.viewCost ? values.cost_price : undefined,
          barcode: values.barcode,
          tax_code: values.tax_code,
          tax_type: values.tax_type,
          tax_rate_manual: values.tax_rate_manual,
          inventory_unit_label: values.inventory_unit_label,
          description: values.description,
          image_url: resolvedImageUrl,
          measure_unit_code: values.measure_unit_code,
          quantity_step: values.quantity_step,
          min_quantity: values.min_quantity,
          stock_unit_factor: values.stock_unit_factor ?? 1,
          allows_fraction: values.allows_fraction,
        });

        if (response.error) throw response.error;

        const serverData = Array.isArray(response.data)
          ? response.data[0]
          : response.data;
        const serverProduct = serverData?.product;
        const serverBulkConfig = serverData?.bulk_config;

        const finalProduct: Product = {
          ...originalProduct,
          ...optimisticProduct,
          ...(serverProduct ?? {}),
          bulk_config: serverBulkConfig
            ? {
                product_id: serverBulkConfig.product_id,
                measure_unit_code: normalizeMeasureUnitCode(
                  serverBulkConfig.measure_unit_code,
                ),
                quantity_step: Number(serverBulkConfig.quantity_step),
                min_quantity: Number(serverBulkConfig.min_quantity),
                stock_unit_factor: Number(serverBulkConfig.stock_unit_factor),
                allows_fraction: Boolean(serverBulkConfig.allows_fraction),
              }
            : optimisticBulkConfig,
          on_hand:
            typeof serverProduct?.on_hand === "number"
              ? serverProduct.on_hand
              : originalProduct.on_hand,
          image_url:
            (serverProduct?.image_url as string | undefined | null) ??
            resolvedImageUrl ??
            "",
        };

        updateProductSync(productId, finalProduct);
        void useProductsStore.getState().fetchProducts(true);
        return { success: true };
      } catch (error: any) {
        updateProductSync(productId, originalProduct);
        const raw = error?.message || "Error al actualizar";
        const message = raw.includes("STORE_COUNTRY_REQUIRED")
          ? "Tu tienda no tiene país configurado. Complétalo en Ajustes de tienda antes de editar productos a granel."
          : raw;
        return { success: false, error: message };
      } finally {
        setIsUpdating(false);
      }
    },
    [
      currentEmployee?.id,
      productPermissions.update,
      productPermissions.viewCost,
      updateProductSync,
    ],
  );

  return { updateBulkProduct, isUpdating };
}
