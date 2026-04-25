"use client";

import { useCallback, useState } from "react";
import { useProductsStore, type Product } from "./use-products";
import {
  updatePackagedProductAction,
  type PresentationInput,
} from "../actions/update-packaged-product";
import { usePOSSession } from "@features/pos";
import { getRolePermissionPolicy } from "@features/pos";
import type { ProductTaxSubmitPayload } from "@/lib/product-tax/product-tax";
import {
  removeProductImageFile,
  uploadProductImageFile,
} from "../lib/product-image-storage";

type UpdatePackagedPayload = {
  name: string;
  sku?: string | null;
  price: number;
  secondary_price?: number | null;
  tertiary_price?: number | null;
  cost_price?: number | null;
  barcode?: string | null;
  inventory_unit_label?: string;
  description?: string | null;
  image_url?: string | null;
  presentations: PresentationInput[];
  presentations_to_delete?: string[];
} & Partial<ProductTaxSubmitPayload>;

export function useUpdatePackagedProduct() {
  const [isUpdating, setIsUpdating] = useState(false);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).products;
  const updateProductSync = useProductsStore((s) => s.updateProductAfterSync);

  const updatePackagedProduct = useCallback(
    async (
      productId: string,
      values: UpdatePackagedPayload,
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

      const optimisticPresentations = values.presentations
        .filter((p) => p.is_active !== false)
        .map((p) => ({
          id: p.id ?? `temp-pres-${Math.random()}`,
          name: p.name,
          description: p.description ?? null,
          image_url: p.image_url ?? null,
          sku: p.sku ?? null,
          barcode: p.barcode ?? null,
          price: p.price,
          secondary_price: p.secondary_price ?? null,
          tertiary_price: p.tertiary_price ?? null,
          unit_factor: p.unit_factor,
          is_sellable: p.is_sellable ?? true,
          is_active: true,
        }));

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
        inventory_unit_label:
          values.inventory_unit_label ?? originalProduct.inventory_unit_label,
        tax_code: values.tax_code ?? originalProduct.tax_code ?? null,
        tax_type: values.tax_type ?? originalProduct.tax_type ?? null,
        presentations: optimisticPresentations,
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

        const response = await updatePackagedProductAction({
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
          presentations: values.presentations,
          presentations_to_delete: values.presentations_to_delete ?? [],
        });

        if (response.error) throw response.error;

        const serverData = Array.isArray(response.data)
          ? response.data[0]
          : response.data;
        const serverProduct = serverData?.product;
        const serverPresentations: any[] = serverData?.presentations ?? [];

        const finalProduct: Product = {
          ...originalProduct,
          ...optimisticProduct,
          ...(serverProduct ?? {}),
          presentations:
            serverPresentations.length > 0
              ? serverPresentations.map((p) => ({
                  id: p.id,
                  name: p.name,
                  description: p.description ?? null,
                  image_url: p.image_url ?? null,
                  sku: p.sku ?? null,
                  barcode: p.barcode ?? null,
                  price: Number(p.price ?? 0),
                  secondary_price:
                    p.secondary_price !== null && p.secondary_price !== undefined
                      ? Number(p.secondary_price)
                      : null,
                  tertiary_price:
                    p.tertiary_price !== null && p.tertiary_price !== undefined
                      ? Number(p.tertiary_price)
                      : null,
                  unit_factor: Number(p.unit_factor ?? 1),
                  is_sellable:
                    typeof p.is_sellable === "boolean" ? p.is_sellable : true,
                  is_active:
                    typeof p.is_active === "boolean" ? p.is_active : true,
                }))
              : optimisticProduct.presentations,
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
        return { success: false, error: error.message || "Error al actualizar" };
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

  return { updatePackagedProduct, isUpdating };
}
