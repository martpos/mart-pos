"use client";

import { useProductsStore, Product } from "@features/inventory";
import { useStore } from "@features/stores";
import { searchProductsPOSAction } from "@features/inventory";
import { normalizePublicStorageUrl } from "@/lib/supabase/normalize-public-storage-url";
import { useActiveStoreEnvironment } from "@features/stores";
import { appLogger } from "@/lib/observability/logger";
import {
  buildSellableKey,
  normalizeBulkConfig,
  normalizeProductKind,
  normalizeProductPresentations,
  normalizeVariantAttributes,
  type SellableType,
} from "../lib/product-types";
import type { SearchProductsPOS } from "../actions/search-products-pos";

function toNumericTaxRate(value: unknown) {
  if (value === null || value === undefined || value === "") return 0;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

export interface SellableProduct extends Product {
  sellable_id: string;
  sellable_type: SellableType;
  presentation_id: string | null;
  sale_unit_label: string;
  unit_factor: number;
  sellable_key: string;
}

function toBaseProduct(
  remote: Partial<SearchProductsPOS>,
  activeStoreId: string,
  environment: "sandbox" | "production",
  localProduct?: Product | null,
): Product {
  return {
    id: String(remote.id ?? ""),
    store_id: activeStoreId,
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
    price: Number(remote.price ?? 0),
    secondary_price:
      remote.secondary_price !== undefined ? remote.secondary_price : null,
    tertiary_price:
      remote.tertiary_price !== undefined ? remote.tertiary_price : null,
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
    category_name: remote.category ?? null,
    on_hand:
      typeof remote.on_hand === "number" ? remote.on_hand : Number(remote.on_hand ?? 0),
    has_expiration: remote.has_expiration ?? false,
    is_deleted: Boolean(remote.is_deleted),
    is_visible_public: remote.is_visible_public ?? null,
    product_kind: normalizeProductKind(remote.product_kind),
    parent_product_id:
      remote.parent_product_id !== null && remote.parent_product_id !== undefined
        ? String(remote.parent_product_id)
        : null,
    parent_product_name:
      remote.parent_product_name !== null && remote.parent_product_name !== undefined
        ? String(remote.parent_product_name)
        : null,
    variant_attributes: normalizeVariantAttributes(remote.variant_attributes),
    is_sellable:
      typeof remote.is_sellable === "boolean" ? remote.is_sellable : true,
    tracks_inventory:
      typeof remote.tracks_inventory === "boolean"
        ? remote.tracks_inventory
        : true,
    inventory_unit_label:
      remote.inventory_unit_label && String(remote.inventory_unit_label).trim()
        ? String(remote.inventory_unit_label)
        : "unit",
    presentations:
      normalizeProductPresentations(remote.presentations).length > 0
        ? normalizeProductPresentations(remote.presentations)
        : localProduct?.presentations ?? [],
    bulk_config: normalizeBulkConfig(remote.bulk_config),
    variant_count:
      typeof remote.variant_count === "number"
        ? remote.variant_count
        : Number(remote.variant_count ?? 0) ||
          localProduct?.variant_count ||
          localProduct?.variant_children.length ||
          0,
    variant_children: localProduct?.variant_children ?? [],
    created_at: remote.created_at ?? new Date().toISOString(),
    updated_at: remote.updated_at ?? new Date().toISOString(),
    total_count:
      typeof remote.total_count === "number"
        ? remote.total_count
        : Number(remote.total_count ?? 0) || 0,
  };
}

function toSellableProduct(
  remote: Partial<SearchProductsPOS>,
  activeStoreId: string,
  environment: "sandbox" | "production",
  localProduct?: Product | null,
): SellableProduct {
  const base = toBaseProduct(remote, activeStoreId, environment, localProduct);
  const sellableType = remote.sellable_type === "presentation" ? "presentation" : "product";
  const presentationId =
    remote.presentation_id !== null && remote.presentation_id !== undefined
      ? String(remote.presentation_id)
      : null;
  const sellableId =
    remote.sellable_id !== null && remote.sellable_id !== undefined
      ? String(remote.sellable_id)
      : base.id;
  const unitFactor = Number(remote.unit_factor ?? 1);
  const resolvedSaleUnitLabel =
    sellableType === "presentation" ||
    base.product_kind === "variant" ||
    base.product_kind === "variant_child" ||
    base.product_kind === "unit" ||
    base.product_kind === "presentation"
      ? "unit"
      : remote.sale_unit_label && String(remote.sale_unit_label).trim()
        ? String(remote.sale_unit_label)
        : base.inventory_unit_label;

  return {
    ...base,
    sellable_id: sellableId,
    sellable_type: sellableType,
    presentation_id: presentationId,
    sale_unit_label: resolvedSaleUnitLabel,
    unit_factor: Number.isFinite(unitFactor) && unitFactor > 0 ? unitFactor : 1,
    sellable_key: buildSellableKey({
      sellable_id: sellableId,
      sellable_type: sellableType,
      presentation_id: presentationId,
    }),
  };
}

function expandProductToSellables(product: Product): SellableProduct[] {
  const isBaseActive = product.status === "active";
  const baseSellable: SellableProduct = {
    ...product,
    sellable_id: product.id,
    sellable_type: "product",
    presentation_id: null,
    sale_unit_label: product.inventory_unit_label,
    unit_factor: 1,
    sellable_key: buildSellableKey({
      sellable_id: product.id,
      sellable_type: "product",
      presentation_id: null,
    }),
  };

  if (
    (product.product_kind === "unit" ||
      product.product_kind === "presentation") &&
    product.presentations.length > 0
  ) {
    return [
      ...(isBaseActive ? [baseSellable] : []),
      ...product.presentations
      .filter((presentation) => presentation.is_active !== false)
      .map((presentation) => ({
        ...product,
        sellable_id: presentation.id,
        sellable_type: "presentation" as const,
        presentation_id: presentation.id,
        sale_unit_label: "unit",
        unit_factor: presentation.unit_factor,
        image_url: presentation.image_url ?? product.image_url,
        price: presentation.price ?? product.price,
        sku: presentation.sku ?? product.sku,
        barcode: presentation.barcode ?? product.barcode,
        sellable_key: buildSellableKey({
          sellable_id: presentation.id,
          sellable_type: "presentation",
          presentation_id: presentation.id,
        }),
      })),
    ];
  }

  if (
    product.product_kind === "variant" &&
    product.variant_children.length > 0
  ) {
    return [
      ...(isBaseActive ? [baseSellable] : []),
      ...product.variant_children
      .filter(
        (child) =>
          !child.is_deleted && child.is_sellable && child.status === "active",
      )
      .map((child) => ({
        ...child,
        sellable_id: child.id,
        sellable_type: "product" as const,
        presentation_id: null,
        sale_unit_label: "unit",
        unit_factor: 1,
        sellable_key: buildSellableKey({
          sellable_id: child.id,
          sellable_type: "product",
          presentation_id: null,
        }),
      })),
    ];
  }

  return isBaseActive ? [baseSellable] : [];
}

function expandRemoteSellableProduct(product: SellableProduct): SellableProduct[] {
  const isBaseActive = product.status === "active";
  if (
    product.sellable_type === "presentation" ||
    product.product_kind === "variant_child"
  ) {
    return isBaseActive ? [product] : [];
  }

  if (
    (product.product_kind === "unit" ||
      product.product_kind === "presentation") &&
    product.presentations.length > 0
  ) {
    return [
      ...(isBaseActive ? [product] : []),
      ...product.presentations
      .filter((presentation) => presentation.is_active !== false)
      .map((presentation) => ({
        ...product,
        sellable_id: presentation.id,
        sellable_type: "presentation" as const,
        presentation_id: presentation.id,
        sale_unit_label: "unit",
        unit_factor: presentation.unit_factor,
        image_url: presentation.image_url ?? product.image_url,
        price: presentation.price ?? product.price,
        secondary_price: presentation.secondary_price ?? product.secondary_price,
        tertiary_price: presentation.tertiary_price ?? product.tertiary_price,
        sku: presentation.sku ?? product.sku,
        barcode: presentation.barcode ?? product.barcode,
        sellable_key: buildSellableKey({
          sellable_id: presentation.id,
          sellable_type: "presentation",
          presentation_id: presentation.id,
        }),
      })),
    ];
  }

  if (product.product_kind === "variant" && product.variant_children.length > 0) {
    return [
      ...(isBaseActive ? [product] : []),
      ...product.variant_children
      .filter(
        (child) =>
          !child.is_deleted && child.is_sellable && child.status === "active",
      )
      .map((child) => ({
        ...child,
        sellable_id: child.id,
        sellable_type: "product" as const,
        presentation_id: null,
        sale_unit_label: "unit",
        unit_factor: 1,
        sellable_key: buildSellableKey({
          sellable_id: child.id,
          sellable_type: "product",
          presentation_id: null,
        }),
      })),
    ];
  }

  return isBaseActive ? [product] : [];
}

function matchesSellableTerm(product: SellableProduct, term: string) {
  const normalized = term.toLowerCase();
  const variantText = Object.values(product.variant_attributes).join(" ").toLowerCase();

  return (
    product.name.toLowerCase().includes(normalized) ||
    product.sale_unit_label.toLowerCase().includes(normalized) ||
    product.barcode?.toLowerCase().includes(normalized) ||
    product.sku?.toLowerCase().includes(normalized) ||
    variantText.includes(normalized)
  );
}

function matchesExactLookup(product: SellableProduct, value: string) {
  const barcode = product.barcode?.trim() ?? "";
  const sku = product.sku?.trim() ?? "";
  return barcode === value || sku === value;
}

export function useProductSearch() {
  const { allProducts, upsertProduct } = useProductsStore();
  const { activeStore } = useStore();
  const { environment } = useActiveStoreEnvironment(activeStore?.id);

  const findLocalProductForRemote = (remote: Partial<SearchProductsPOS>) => {
    const remoteId =
      remote.id !== null && remote.id !== undefined ? String(remote.id) : null;
    const parentId =
      remote.parent_product_id !== null && remote.parent_product_id !== undefined
        ? String(remote.parent_product_id)
        : null;

    return (
      allProducts.find((product) => product.id === remoteId) ??
      allProducts.find((product) => product.id === parentId) ??
      null
    );
  };

  const toLocalSellables = () =>
    allProducts
      .filter(
        (product) =>
          !product.is_deleted &&
          product.is_sellable &&
          (product.status === "active" ||
            (product.product_kind === "variant" &&
              product.variant_children.some(
                (child) =>
                  !child.is_deleted &&
                  child.is_sellable &&
                  child.status === "active",
              ))),
      )
      .flatMap(expandProductToSellables);

  const scanProduct = async (value: string) => {
    if (!activeStore?.id || !value) return null;

    const localMatch = toLocalSellables().find((product) => matchesExactLookup(product, value));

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
          const remoteProduct = toSellableProduct(
            data[0],
            activeStore.id,
            environment,
            findLocalProductForRemote(data[0]),
          );
          upsertProduct(remoteProduct);
          const [resolvedMatch] = expandRemoteSellableProduct(remoteProduct).filter(
            (item) =>
              !item.is_deleted &&
              item.is_sellable &&
              item.status === "active",
          );
          return resolvedMatch ?? null;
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

    if (localMatch) {
      backgroundSync();
      return localMatch;
    }

    return await backgroundSync();
  };

  const scanProducts = (
    value: string,
    onUpdate?: (results: SellableProduct[]) => void,
  ): SellableProduct[] => {
    if (!activeStore?.id || !value) return [];

    const localMatches = toLocalSellables().filter((product) =>
      matchesExactLookup(product, value),
    );

    const backgroundSync = async () => {
      try {
        const { data, error } = await searchProductsPOSAction(
          activeStore.id,
          environment,
          "search",
          value,
        );

        if (error) return [];

        const remoteResults = (data || []).flatMap((item) =>
          expandRemoteSellableProduct(
            toSellableProduct(
              item,
              activeStore.id,
              environment,
              findLocalProductForRemote(item),
            ),
          ),
        );
        const exactMatches = remoteResults.filter((product) =>
          matchesExactLookup(product, value),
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
    onUpdate?: (results: SellableProduct[]) => void,
  ): SellableProduct[] => {
    if (!activeStore?.id || !value) return [];

    const localResults = toLocalSellables().filter((product) =>
      matchesSellableTerm(product, value),
    );

    const backgroundSync = async () => {
      try {
        const { data, error } = await searchProductsPOSAction(
          activeStore.id,
          environment,
          "search",
          value,
        );

        if (error) return [];

        const remoteProducts = (data || []).map((item) =>
          toSellableProduct(
            item,
            activeStore.id,
            environment,
            findLocalProductForRemote(item),
          ),
        );
        remoteProducts.forEach(upsertProduct);
        const remoteResults = remoteProducts.flatMap(expandRemoteSellableProduct);
        const activeRemoteResults = remoteResults.filter(
          (product) =>
            !product.is_deleted &&
            product.is_sellable &&
            product.status === "active",
        );
        // Preserve local results not returned by remote (e.g. variant children
        // of inactive parents that the SQL query filters out)
        const remoteKeys = new Set(activeRemoteResults.map((p) => p.sellable_key));
        const localOnlyResults = localResults.filter((p) => !remoteKeys.has(p.sellable_key));
        const merged = [...activeRemoteResults, ...localOnlyResults];
        onUpdate?.(merged);
        return merged;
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
