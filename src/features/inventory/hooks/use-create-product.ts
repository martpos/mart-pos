"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useProductsStore, Product } from "./use-products";
import { useStore } from "@features/stores";
import {
  createBulkProductAction,
  createPackagedProductAction,
  createSimpleProductAction,
  createVariantProductAction,
} from "@features/inventory";
import { setProductImageAction } from "../actions/set-product-image";
import { usePOSSession } from "@features/pos";
import { getRolePermissionPolicy } from "@features/pos";
import { useStoreEnvironment } from "@features/stores";
import type { ProductTaxSubmitPayload } from "@/lib/product-tax/product-tax";
import { useQueryClient } from "@tanstack/react-query";
import { invalidateStoreBusinessOverviewQuery } from "@features/stores";
import { createClient } from "@/lib/supabase/client";
import { normalizeBulkConfig, normalizeProductPresentations } from "../lib/product-types";

function extractCreatedProduct(data: any) {
  if (Array.isArray(data)) return data[0] ?? null;
  if (data && typeof data === "object" && "product" in data) {
    const payload = data as {
      product?: Record<string, unknown>;
      children?: Array<Record<string, unknown>>;
      presentations?: Array<Record<string, unknown>>;
      bulk_config?: Record<string, unknown>;
    };
    const product = payload.product ?? null;
    if (!product) return null;

    const children = Array.isArray(payload.children) ? payload.children : [];
    const presentations = Array.isArray(payload.presentations) ? payload.presentations : [];
    const bulk_config = payload.bulk_config ?? null;

    return {
      ...product,
      presentations,
      bulk_config,
      variant_count:
        typeof product.variant_count === "number"
          ? product.variant_count
          : children.length,
      variant_children: children.map((child) => ({
        ...child,
        parent_product_id: child.parent_product_id ?? product.id ?? null,
        parent_product_name: child.parent_product_name ?? product.name ?? null,
        environment: child.environment ?? product.environment ?? "sandbox",
        store_id: child.store_id ?? product.store_id ?? null,
      })),
    };
  }
  return data ?? null;
}

export function useCreateProduct() {
  const [isSyncing, setIsSyncing] = useState(false);
  const isMounted = useRef(true);
  const queryClient = useQueryClient();

  const addProductLocal = useProductsStore((state) => state.addProduct);
  const updateProductSync = useProductsStore(
    (state) => state.updateProductAfterSync,
  );
  const setSyncError = useProductsStore((state) => state.setSyncError);
  const activeStore = useStore((state) => state.activeStore);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;
  const canCreateProducts = productPermissions.create;

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const performSync = useCallback(
    async (tempId: string, values: any, imageFile: File | null) => {
      if (!activeStore) return { success: false, error: "Tienda no activa" };

      try {
        setSyncError(tempId, null);

        // Create the product without the image file — file stays on the client
        const payload = {
          ...values,
          store_id: activeStore.id,
          environment:
            values.environment ??
            useStoreEnvironment.getState().getEnvironment(activeStore.id),
        };

        const response =
          values.kind === "packaged"
            ? await createPackagedProductAction(payload)
            : values.kind === "bulk"
              ? await createBulkProductAction(payload)
              : values.kind === "variant"
                ? await createVariantProductAction(payload)
                : await createSimpleProductAction(payload);

        const resolvedData = extractCreatedProduct(response.data);
        const hasPersistedProduct = Boolean(resolvedData?.id);

        if (response.error && !hasPersistedProduct) {
          const raw = response.error.message;
          const friendly = raw.includes("STORE_COUNTRY_REQUIRED")
            ? "Tu tienda no tiene país configurado. Complétalo en Ajustes de tienda antes de crear productos a granel."
            : raw;
          setSyncError(tempId, friendly);
          return { success: false, error: friendly };
        }

        const productId = resolvedData?.id;

        // Upload image directly from the client to Supabase Storage,
        // bypassing the Server Action to avoid Vercel's 4.5MB payload limit.
        if (imageFile && productId) {
          try {
            const ext = imageFile.name.split(".").pop() || "png";
            const path = `${activeStore.id}/${productId}/main.${ext}`;
            const supabase = createClient();

            const { error: uploadError } = await supabase.storage
              .from("product-images")
              .upload(path, imageFile, { upsert: true, contentType: imageFile.type });

            if (uploadError) {
              console.warn("[CREATE_PRODUCT] image upload failed", uploadError);
            } else {
              const { data: urlData } = supabase.storage
                .from("product-images")
                .getPublicUrl(path);

              await setProductImageAction({
                productId,
                imageUrl: urlData.publicUrl,
              });

              if (resolvedData) resolvedData.image_url = urlData.publicUrl;
            }
          } catch (imgErr) {
            console.warn("[CREATE_PRODUCT] image upload error", imgErr);
          }
        }

        updateProductSync(tempId, resolvedData);
        await invalidateStoreBusinessOverviewQuery(queryClient, activeStore.id);

        if (response.error && hasPersistedProduct) {
          return {
            success: true,
            data: resolvedData,
            warning: response.error.message,
          };
        }

        return { success: true, data: resolvedData };
      } catch (error: any) {
        const errorMsg = error?.message || "Error de conexión";
        setSyncError(tempId, errorMsg);
        return { success: false, error: errorMsg };
      }
    },
    [activeStore, queryClient, updateProductSync, setSyncError],
  );

  const createProduct = useCallback(
    async (
      values: any & ProductTaxSubmitPayload,
      imageFile: File | null,
      options?: { environmentOverride?: "sandbox" | "production" },
    ) => {
      if (!activeStore) return { success: false, error: "No active store" };
      if (!canCreateProducts) {
        return {
          success: false,
          error: "No tienes permisos para crear productos",
        };
      }

      const tempId = `temp-${Date.now()}`;
      let tempImageUrl = "";
      if (imageFile) {
        try {
          tempImageUrl = URL.createObjectURL(imageFile);
        } catch (e) {
          if (e) {
          }
        }
      }

      const targetEnvironment =
        options?.environmentOverride ??
        useStoreEnvironment.getState().getEnvironment(activeStore.id);

      const optimisticProduct: Product = {
        id: tempId,
        store_id: activeStore.id,
        environment: targetEnvironment,
        name: values.name,
        sku: values.sku || null,
        barcode: values.barcode || null,
        image_url: tempImageUrl,
        price: Number(values.price) || 0,
        secondary_price: values.price_2 ? Number(values.price_2) : null,
        tertiary_price: values.price_3 ? Number(values.price_3) : null,
        cost_price: values.cost_price ? Number(values.cost_price) : null,
        tax: Number(values.tax_rate_preview) || 0,
        tax_code: values.tax_code,
        tax_type: values.tax_type,
        tax_rate: Number(values.tax_rate_preview) || 0,
        status: "active",
        category_id: null,
        category_name: null,
        on_hand: 0,
        has_expiration: !!values.has_expiration,
        is_deleted: false,
        is_visible_public: values.is_visible_public ?? true,
        product_kind:
          values.kind === "bulk"
            ? "bulk"
            : values.kind === "variant"
              ? "variant"
              : values.kind === "packaged"
                ? "presentation"
                : "unit",
        parent_product_id: null,
        parent_product_name: null,
        variant_attributes: {},
        is_sellable: values.kind === "variant" ? false : true,
        tracks_inventory: values.kind === "variant" ? false : true,
        inventory_unit_label: values.inventory_unit_label || "unit",
        presentations: normalizeProductPresentations(values.presentations),
        bulk_config:
          values.kind === "bulk"
            ? normalizeBulkConfig({
                measure_unit_code: values.measure_unit_code ?? "unit",
                quantity_step: values.quantity_step ?? 0.001,
                min_quantity: values.min_quantity ?? values.quantity_step ?? 0.001,
                stock_unit_factor: values.stock_unit_factor ?? 1,
                allows_fraction: values.allows_fraction ?? true,
              })
            : null,
        variant_count: 0,
        variant_children: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        total_count: 0,
        pendingPayload: values,
      };

      addProductLocal(optimisticProduct);
      if (isMounted.current) setIsSyncing(true);

      const result = await performSync(
        tempId,
        {
          ...values,
          price2: values.price_2,
          price3: values.price_3,
          environment: targetEnvironment,
        },
        imageFile,
      );

      if (tempImageUrl.startsWith("blob:")) URL.revokeObjectURL(tempImageUrl);
      if (isMounted.current) setIsSyncing(false);

      return result;
    },
    [activeStore, addProductLocal, canCreateProducts, performSync],
  );

  return { createProduct, isSyncing, performSync };
}
