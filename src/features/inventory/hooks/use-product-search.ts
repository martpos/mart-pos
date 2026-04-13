"use client";

import { useProductsStore, Product } from "@features/inventory";
import { useStore } from "@features/stores";
import { searchProductsPOSAction } from "@features/inventory";
import { normalizePublicStorageUrl } from "@/lib/supabase/normalize-public-storage-url";
import { useActiveStoreEnvironment } from "@features/stores";
import { appLogger } from "@/lib/observability/logger";

function toNumericTaxRate(value: unknown) {
  if (value === null || value === undefined || value === "") return 0;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

export function useProductSearch() {
  const { allProducts, upsertProduct } = useProductsStore();
  const { activeStore } = useStore();
  const { environment } = useActiveStoreEnvironment(activeStore?.id);

  const toProduct = (remote: any): Product => ({
    id: remote.id,
    store_id: activeStore?.id ?? "",
    environment: remote.environment === "production" ? "production" : environment,
    name: remote.name ?? "",
    sku:
      remote.sku !== null && remote.sku !== undefined
        ? String(remote.sku)
        : null,
    barcode:
      remote.barcode !== null && remote.barcode !== undefined
        ? String(remote.barcode)
        : null,
    image_url: normalizePublicStorageUrl(remote.image_url ?? ""),
    price: remote.price ?? 0,
    secondary_price: remote.secondary_price ?? null,
    tertiary_price: remote.tertiary_price ?? null,
    cost_price: remote.cost_price ?? null,
    tax: toNumericTaxRate(remote.tax_rate ?? remote.tax ?? 0),
    tax_code:
      remote.tax_code !== null && remote.tax_code !== undefined
        ? String(remote.tax_code)
        : null,
    tax_type:
      remote.tax_type === "vat" ||
      remote.tax_type === "exempt" ||
      remote.tax_type === "excluded"
        ? remote.tax_type
        : null,
    tax_rate: toNumericTaxRate(remote.tax_rate ?? remote.tax ?? 0),
    status: remote.status ?? "active",
    category_id: remote.category_id ?? null,
    category_name: remote.category_name ?? null,
    on_hand: remote.on_hand ?? 0,
    has_expiration: remote.has_expiration ?? false,
    is_deleted: Boolean(remote.is_deleted),
    is_visible_public: remote.is_visible_public ?? null,
    created_at: remote.created_at ?? new Date().toISOString(),
    updated_at: remote.updated_at ?? new Date().toISOString(),
    total_count: remote.total_count ?? 0,
  });

  const scanProduct = async (value: string) => {
    if (!activeStore?.id || !value) return null;

    // 1. BUSQUEDA LOCAL (Inmediata)
    const localMatch = allProducts.find((p) => {
      return !p.is_deleted && (p.barcode === value || p.sku === value);
    });

    // 2. BUSQUEDA / ACTUALIZACIÓN EN SEGUNDO PLANO
    // No usamos 'await' aquí para no bloquear la UI si ya tenemos localMatch
    const backgroundSync = async () => {
      try {
        const { data, error } = await searchProductsPOSAction(
          activeStore.id,
          environment,
          "scan",
          value,
        );

        if (error) return null;

        if (data && data.length > 0) {
          const remoteProduct = toProduct(data[0]);
          upsertProduct(remoteProduct);
          return remoteProduct.is_deleted ? null : remoteProduct;
        }
      } catch (err) {
        appLogger.error("INVENTORY", "product scan background sync failed", {
          storeId: activeStore.id,
          environment,
          lookupValue: value,
          error: err,
        });
      }
      return null;
    };

    // Si lo tenemos localmente, lo devolvemos ya, pero disparamos el sync
    if (localMatch) {
      backgroundSync();
      return localMatch;
    }

    // Si no está local, esperamos la respuesta del servidor
    return await backgroundSync();
  };

  const scanProducts = (
    value: string,
    onUpdate?: (results: Product[]) => void,
  ): Product[] => {
    if (!activeStore?.id || !value) return [];

    const localMatches = allProducts.filter((p) => {
      const barcode = p.barcode != null ? String(p.barcode).trim() : "";
      const sku = p.sku != null ? String(p.sku) : "";
      return !p.is_deleted && (barcode.trim() === value || sku.trim() === value);
    });

    const backgroundSync = async () => {
      try {
        const { data, error } = await searchProductsPOSAction(
          activeStore.id,
          environment,
          "search",
          value,
        );

        if (error) return [];

        const remoteResults = (data || []).map(toProduct);
        const exactMatches = remoteResults.filter(
          (p) => !p.is_deleted && (p.barcode === value || p.sku === value),
        );
        remoteResults.forEach(upsertProduct);
        onUpdate?.(exactMatches);
        return exactMatches;
      } catch (err) {
        appLogger.error("INVENTORY", "product exact search sync failed", {
          storeId: activeStore.id,
          environment,
          lookupValue: value,
          error: err,
        });
        onUpdate?.([]);
        return [];
      }
    };

    backgroundSync();
    return localMatches;
  };

  const searchProducts = (
    value: string,
    onUpdate?: (results: Product[]) => void,
  ): Product[] => {
    if (!activeStore?.id || !value) return [];

    const term = value.toLowerCase();
    const localResults = allProducts.filter((p) => {
      if (p.is_deleted) return false;
      return (
        p.name.toLowerCase().includes(term) ||
        p.barcode?.includes(term) ||
        p.sku?.includes(term)
      );
    });

    const backgroundSync = async () => {
      try {
        const { data, error } = await searchProductsPOSAction(
          activeStore.id,
          environment,
          "search",
          value,
        );

        if (error) return [];

        const remoteResults = (data || []).map(toProduct);
        remoteResults.forEach(upsertProduct);
        const activeRemoteResults = remoteResults.filter((product) => !product.is_deleted);
        onUpdate?.(activeRemoteResults);
        return activeRemoteResults;
      } catch (err) {
        appLogger.error("INVENTORY", "product search sync failed", {
          storeId: activeStore.id,
          environment,
          lookupValue: value,
          error: err,
        });
        onUpdate?.([]);
        return [];
      }
    };

    backgroundSync();
    return localResults;
  };

  return { searchProducts, scanProduct, scanProducts };
}
