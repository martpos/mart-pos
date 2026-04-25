"use client";

import { useCallback, useState } from "react";
import { useProductsStore, type Product } from "./use-products";
import {
  updateVariantProductAction,
  type VariantChildInput,
} from "../actions/update-variant-product";
import { removeImageProductAction } from "../actions/update-product";
import { setProductImageAction } from "../actions/set-product-image";
import { usePOSSession } from "@features/pos";
import { getRolePermissionPolicy } from "@features/pos";
import type { VariantAttributes } from "../lib/product-types";
import type { ProductTaxSubmitPayload } from "@/lib/product-tax/product-tax";
import { uploadProductImageFile } from "../lib/product-image-storage";

type UpdateVariantPayload = {
  name?: string | null;
  sku?: string | null;
  price?: number | null;
  secondary_price?: number | null;
  tertiary_price?: number | null;
  cost_price?: number | null;
  barcode?: string | null;
  inventory_unit_label?: string | null;
  description?: string | null;
  image_url?: string | null;
  variant_attributes?: VariantAttributes;
  children: VariantChildInput[];
  children_to_delete?: string[];
} & Partial<ProductTaxSubmitPayload>;

export function useUpdateVariantProduct() {
  const [isUpdating, setIsUpdating] = useState(false);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).products;
  const updateProductSync = useProductsStore((s) => s.updateProductAfterSync);

  const updateVariantProduct = useCallback(
    async (
      productId: string,
      values: UpdateVariantPayload,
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

      const optimisticProduct: Product = {
        ...originalProduct,
        name: values.name ?? originalProduct.name,
        sku: values.sku ?? originalProduct.sku,
        price: values.price ?? originalProduct.price,
        secondary_price:
          values.secondary_price !== undefined
            ? values.secondary_price
            : originalProduct.secondary_price,
        tertiary_price:
          values.tertiary_price !== undefined
            ? values.tertiary_price
            : originalProduct.tertiary_price,
        cost_price:
          values.cost_price !== undefined
            ? values.cost_price
            : originalProduct.cost_price,
        barcode: values.barcode ?? originalProduct.barcode,
        inventory_unit_label:
          values.inventory_unit_label ?? originalProduct.inventory_unit_label,
        tax_code: values.tax_code ?? originalProduct.tax_code ?? null,
        tax_type: values.tax_type ?? originalProduct.tax_type ?? null,
        image_url:
          imageFile
            ? URL.createObjectURL(imageFile)
            : imageWasRemoved
              ? ""
              : (values.image_url ?? originalProduct.image_url),
        variant_attributes:
          values.variant_attributes ?? originalProduct.variant_attributes,
        updated_at: new Date().toISOString(),
      };
      updateProductSync(productId, optimisticProduct);

      try {
        const response = await updateVariantProductAction({
          product_id: productId,
          employee_id: currentEmployee.id,
          name: values.name,
          sku: values.sku,
          price: values.price,
          secondary_price: values.secondary_price,
          tertiary_price: values.tertiary_price,
          cost_price: values.cost_price,
          barcode: values.barcode,
          tax_code: values.tax_code,
          tax_type: values.tax_type,
          tax_rate_manual: values.tax_rate_manual,
          inventory_unit_label: values.inventory_unit_label,
          description: values.description,
          variant_attributes: values.variant_attributes,
          children: values.children,
          children_to_delete: values.children_to_delete ?? [],
        });

        if (response.error) throw response.error;

        let warning: string | undefined;

        if (imageWasRemoved && !imageFile && originalProduct.image_url) {
          const removalResult = await removeImageProductAction({
            product_id: productId,
            image_url: originalProduct.image_url,
          });

          if (removalResult?.error) {
            warning =
              removalResult.error instanceof Error
                ? removalResult.error.message
                : String(removalResult.error);
          }
        }

        if (imageFile) {
          try {
            const uploadedImageUrl = await uploadProductImageFile({
              storeId: originalProduct.store_id,
              targetId: productId,
              imageFile,
            });

            const imageResult = await setProductImageAction({
              productId: productId,
              imageUrl: uploadedImageUrl,
            });

            if (imageResult.error) {
              warning = imageResult.error;
            }
          } catch (imageError: any) {
            warning = imageError?.message || "La imagen no se pudo guardar";
          }
        }

        await useProductsStore.getState().fetchProducts(true);
        return warning ? { success: true, warning } : { success: true };
      } catch (error: any) {
        updateProductSync(productId, originalProduct);
        return { success: false, error: error.message || "Error al actualizar" };
      } finally {
        setIsUpdating(false);
      }
    },
    [currentEmployee?.id, productPermissions.update, updateProductSync],
  );

  return { updateVariantProduct, isUpdating };
}
