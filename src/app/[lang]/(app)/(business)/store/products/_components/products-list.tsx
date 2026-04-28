"use client";

import {
  ExpandableList as GenericExpandableList,
  ExpandableListSkeleton as GenericListSkeleton,
  ExpandableListChild,
  PaginationTable,
} from "@features/pos";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  formatStockQuantity,
  useCreateProduct,
  useProductsStore,
  useSetProductDeletedStatus,
  useSetProductPublicVisibility,
  useToggleProductStatus,
  useToggleVariantChildStatus,
  useRestoreVariantChild,
  useUpdateVariantProduct,
  type Product,
} from "@features/inventory";
import { usePOSSession, getRolePermissionPolicy } from "@features/pos";
import {
  useActiveStoreEnvironment,
  useStore,
  useStoreDateFormatter,
} from "@features/stores";
import {
  mapProductTaxRecordToUiState,
  mapProductTaxUiStateToPayload,
} from "@/lib/product-tax/product-tax";
import { cn } from "@/lib/utils";
import {
  IconAlertTriangle,
  IconCopy,
  IconDotsVertical,
  IconEdit,
  IconFilterOff,
  IconPackageExport,
  IconPackageImport,
  IconPackageOff,
  IconPlus,
  IconPower,
  IconRefresh,
  IconSearchOff,
  IconTag,
  IconTrash,
  IconWorldCheck,
  IconWorldOff,
} from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { usePlanLimit } from "@features/billing";
import { useSandboxProductsCount } from "@features/inventory";
import { AddStockSheet } from "./add-stock-modal";
import { CreateVariantChildSheet } from "./create-variant-child-sheet";
import { CreateProductInSandboxModal } from "./create-product-in-sandbox-modal";
import ProductSheet from "./create-product-modal";
import { DeleteProductModal } from "./delete-product-modal";
import { EditBulkProductSheet } from "./edit-bulk-product-sheet";
import { EditPackagedProductSheet } from "./edit-packaged-product-sheet";
import { EditVariantParentSheet } from "./edit-variant-parent-sheet";
import { ProductDetailsSheet } from "./product-details-sheet";
import { RemoveStockSheet } from "./remove-stock-sheet";
import { ToggleStatusModal } from "./toggle-status-modal";
import { PRODUCT_KIND_APPEARANCE } from "./product-kind-appearance";

type EffectiveKind =
  | "simple"
  | "packaged"
  | "bulk"
  | "variant_parent"
  | "variant_child";

function getEffectiveKind(p: Product): EffectiveKind {
  if (p.product_kind === "bulk") return "bulk";
  if (p.product_kind === "variant") return "variant_parent";
  if (p.product_kind === "variant_child") return "variant_child";
  if (p.product_kind === "presentation") return "packaged";
  return "simple";
}

function getVariantChildrenCount(product: Product) {
  if (Array.isArray(product.variant_children)) {
    return product.variant_children.filter((child) => !child.is_deleted).length;
  }

  if (typeof product.variant_count === "number" && product.variant_count > 0) {
    return product.variant_count;
  }

  return 0;
}

type TFunction = (key: string, options?: Record<string, unknown>) => string;

function getProductUnitLabel(product: Product, t: TFunction) {
  const label = String(product.inventory_unit_label ?? "").trim().toLowerCase();
  if (!label) return t("list.unitDefault");
  const translated = t(`unitLabels.${label}`);
  return translated !== `unitLabels.${label}` ? translated : label;
}

function getPriceSuffix(product: Product, t: TFunction) {
  if (product.product_kind === "bulk") {
    return t("list.priceSuffix.per", { unit: getProductUnitLabel(product, t) });
  }
  return "";
}

function getStockSuffix(product: Product, t: TFunction) {
  return getProductUnitLabel(product, t);
}

const KIND_BADGE_CLASS: Record<EffectiveKind, string> = {
  simple: PRODUCT_KIND_APPEARANCE.unit.badgeClass,
  packaged: PRODUCT_KIND_APPEARANCE.pack.badgeClass,
  bulk: PRODUCT_KIND_APPEARANCE.bulk.badgeClass,
  variant_parent: PRODUCT_KIND_APPEARANCE.variants.badgeClass,
  variant_child: PRODUCT_KIND_APPEARANCE.variants.badgeClass,
};

export default function ProductsList() {
  const { t } = useTranslation("app-store-products");
  const { formatDateTime } = useStoreDateFormatter();
  const {
    isLoading,
    _hasHydrated,
    totalCount,
    limit,
    offset,
    setPage,
    search,
    status,
    allProducts,
    paginatedProducts,
    fetchProducts,
    syncScope,
    setSearch,
  } = useProductsStore();

  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [productToToggle, setProductToToggle] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [productToCopyToSandbox, setProductToCopyToSandbox] =
    useState<Product | null>(null);
  const [productToAddStock, setProductToAddStock] = useState<Product | null>(
    null,
  );
  const [productToRemoveStock, setProductToRemoveStock] =
    useState<Product | null>(null);
  const [variantParentToCreateChild, setVariantParentToCreateChild] =
    useState<Product | null>(null);

  const { toggleStatus, isPending } = useToggleProductStatus();
  const { toggleVariantChildStatus, isPending: isTogglingVariantChild } =
    useToggleVariantChildStatus();
  const { setDeletedStatus, isPending: isDeleting } =
    useSetProductDeletedStatus();
  const { updateVariantProduct, isUpdating: isUpdatingVariant } =
    useUpdateVariantProduct();
  const { restoreVariantChild, isRestoring } = useRestoreVariantChild();
  const { setPublicVisibility } = useSetProductPublicVisibility();
  const setProductDeletedState = useProductsStore((s) => s.setProductDeletedState);
  const syncErrors = useProductsStore((s) => s.syncErrors);
  const removeProduct = useProductsStore((s) => s.removeProduct);
  const { performSync, createProduct } = useCreateProduct();
  const activeStore = useStore((state) => state.activeStore);
  const activeStoreId = activeStore?.id;
  const { environment, setEnvironment: setStoreEnvironment } =
    useActiveStoreEnvironment(activeStoreId);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).products;
  const productLimit = usePlanLimit("products");
  const sandboxProductsCountQuery = useSandboxProductsCount(activeStoreId);
  const isCreateDisabled =
    environment === "sandbox" &&
    ((sandboxProductsCountQuery.data ?? 0) >= 10 ||
      (productLimit.isReady && productLimit.hasLimit && productLimit.reached));

  const kindLabel: Record<EffectiveKind, string> = {
    simple: t("list.kinds.simple"),
    packaged: t("list.kinds.packaged"),
    bulk: t("list.kinds.bulk"),
    variant_parent: t("list.kinds.variantParent"),
    variant_child: t("list.kinds.variantChild"),
  };

  const getSyncErrorLabel = (product: Product) => {
    const rawError = String(syncErrors[product.id] || "").trim();
    if (!rawError) return t("sync.networkError");
    if (rawError.includes("PLAN_LIMIT_REACHED_PRODUCTS")) {
      return t("sync.limitReachedProducts");
    }
    return rawError;
  };

  const productsWithErrors = useMemo(() => {
    return allProducts.filter(
      (p) => p.id.startsWith("temp-") && syncErrors[p.id],
    );
  }, [allProducts, syncErrors]);

  const successfulProducts = useMemo(() => {
    const flattened: Product[] = [];
    const sourceProducts = status === "deleted" ? allProducts : paginatedProducts;

    for (const p of sourceProducts) {
      if (p.id.startsWith("temp-") && syncErrors[p.id]) continue;

      const includeParent =
        status === "deleted"
          ? p.is_deleted
          : !p.is_deleted;

      if (includeParent) {
        flattened.push(p);
      }

      if (p.product_kind === "variant" && p.variant_children.length > 0) {
        for (const child of p.variant_children) {
          const shouldIncludeChild =
            status === "deleted" ? child.is_deleted : !child.is_deleted;

          if (!shouldIncludeChild) continue;

          flattened.push({
            ...child,
            parent_product_id: child.parent_product_id ?? p.id,
            parent_product_name: child.parent_product_name ?? p.name,
          });
        }
      }
    }

    return flattened;
  }, [allProducts, paginatedProducts, status, syncErrors]);

  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.ceil(totalCount / limit) || 1;

  useEffect(() => {
    if (_hasHydrated) {
      syncScope(activeStoreId);
      setPage(1);
      setSearch("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStoreId, environment, _hasHydrated]);

  useEffect(() => {
    if (activeStoreId && _hasHydrated) {
      fetchProducts(true);
    }
  }, [
    activeStoreId,
    environment,
    _hasHydrated,
    offset,
    search,
    status,
    fetchProducts,
  ]);

  useEffect(() => {
    fetchProducts(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openDetails = (product: Product) => {
    setProductToEdit(product);
  };

  const handleDeleteProduct = async (product: Product) => {
    if (
      product.product_kind === "variant_child" &&
      typeof product.parent_product_id === "string" &&
      product.parent_product_id.length > 0
    ) {
      const result = await updateVariantProduct(product.parent_product_id, {
        children: [],
        children_to_delete: [product.id],
      });
      if (result.success) {
        setProductDeletedState(product.id, true);
        toast.success(t("form.messages.deleted"));
      } else {
        toast.error(result.error ?? t("form.messages.deleteError"));
      }
      return;
    }

    await setDeletedStatus(product.id, true);
  };

  const handleRestoreProduct = async (product: Product) => {
    if (
      product.product_kind === "variant_child" &&
      typeof product.parent_product_id === "string" &&
      product.parent_product_id.length > 0
    ) {
      const result = await restoreVariantChild(
        product.parent_product_id,
        product.id,
      );
      if (result.success) {
        setProductDeletedState(product.id, false);
        void fetchProducts(true);
        toast.success(t("form.messages.restored"));
      } else {
        toast.error(result.error ?? t("form.messages.restoreError"));
      }
      return;
    }

    await setDeletedStatus(product.id, false);
  };

  const calculateFinalPrice = (price: number, tax: number) =>
    price + price * (tax / 100);

  const handleCreateInSandbox = async (product: Product) => {
    const fiscalUiState = mapProductTaxRecordToUiState(
      activeStore?.country,
      product,
    );
    const fiscalPayload = mapProductTaxUiStateToPayload(
      activeStore?.country,
      fiscalUiState,
      t,
    );

    if (!fiscalPayload.success) {
      toast.error(t(`form.taxUi.errors.${fiscalPayload.errorKey}`));
      return;
    }

    const result = await createProduct(
      {
        name: product.name,
        sku: product.sku ?? undefined,
        barcode: product.barcode ?? undefined,
        price: product.price,
        price_2: product.secondary_price ?? undefined,
        price_3: product.tertiary_price ?? undefined,
        cost_price: product.cost_price ?? undefined,
        has_expiration: product.has_expiration,
        is_visible_public: false,
        employee_id: currentEmployee?.id,
        ...fiscalPayload.payload,
      },
      null,
      { environmentOverride: "sandbox" },
    );

    if (result?.success) {
      toast.success(t("form.messages.createdInSandbox"), {
        action: {
          label: t("actions.goToSandbox"),
          onClick: () => {
            setStoreEnvironment("sandbox");
            void fetchProducts(true);
          },
        },
      });
      return;
    }

    toast.error(t("form.messages.createSandboxError"));
  };

  const showSkeleton =
    !_hasHydrated || (isLoading && paginatedProducts.length === 0);

  if (showSkeleton) {
    return <GenericListSkeleton rows={limit} />;
  }

  if (!productPermissions.view) {
    return (
      <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
        {t("list.permissions.viewDenied")}
      </div>
    );
  }

  const showEmpty = successfulProducts.length === 0 && !isLoading;

  if (showEmpty) {
    const isFiltered = status !== "all";
    const isSearching = search.trim() !== "";

    return (
      <div className="flex min-h-100 w-full flex-col justify-center p-4">
        {productPermissions.create && (
          <ProductSheet
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
            storeCountry={activeStore?.country ?? "US"}
          />
        )}
        <Empty>
          <EmptyHeader>
            <EmptyMedia>
              {isSearching ? (
                <IconSearchOff className="size-12 text-muted-foreground/50" />
              ) : isFiltered ? (
                <IconFilterOff className="size-12 text-muted-foreground/50" />
              ) : (
                <IconPackageOff className="size-12 text-muted-foreground/50" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {isSearching
                ? t("list.empty.noMatches")
                : isFiltered
                  ? t("list.empty.noProductsForStatus", { status })
                  : t("list.empty.noProducts")}
            </EmptyTitle>
            <EmptyDescription>
              {isSearching
                ? t("list.empty.searchDescription", { query: search })
                : isFiltered
                  ? t("list.empty.filterDescription", { status })
                  : t("list.empty.noProductsInStore")}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {!isSearching && !isFiltered && productPermissions.create && (
              <Button
                className="gap-2"
                disabled={isCreateDisabled}
                onClick={() => setIsCreateModalOpen(true)}
              >
                <IconPlus className="size-4" /> {t("list.empty.createFirst")}
              </Button>
            )}
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-8 transition-opacity duration-300",
        isLoading ? "opacity-60 pointer-events-none" : "opacity-100",
      )}
    >
      {/* Modales y Sheets */}
      <ToggleStatusModal
        product={productToToggle}
        onClose={() => setProductToToggle(null)}
        onConfirm={() => {
          if (productToToggle) {
            if (
              productToToggle.product_kind === "variant_child" &&
              productToToggle.parent_product_id
            ) {
              void toggleVariantChildStatus({
                parentId: productToToggle.parent_product_id,
                childId: productToToggle.id,
                currentStatus: productToToggle.status,
              });
            } else {
              void toggleStatus(productToToggle.id, productToToggle.status);
            }
          }
          setProductToToggle(null);
        }}
        isPending={isPending || isTogglingVariantChild}
      />
      <DeleteProductModal
        product={productToDelete}
        onClose={() => setProductToDelete(null)}
        onConfirm={async () => {
          if (productToDelete) {
            await handleDeleteProduct(productToDelete);
          }
          setProductToDelete(null);
        }}
        isPending={isDeleting || isUpdatingVariant || isRestoring}
      />
      <CreateProductInSandboxModal
        product={productToCopyToSandbox}
        onClose={() => setProductToCopyToSandbox(null)}
        onConfirm={async () => {
          if (productToCopyToSandbox) {
            await handleCreateInSandbox(productToCopyToSandbox);
          }
          setProductToCopyToSandbox(null);
        }}
      />
      <RemoveStockSheet
        product={productToRemoveStock}
        isOpen={!!productToRemoveStock}
        onClose={() => setProductToRemoveStock(null)}
      />
      <AddStockSheet
        product={productToAddStock}
        isOpen={!!productToAddStock}
        onClose={() => setProductToAddStock(null)}
      />
      <CreateVariantChildSheet
        product={variantParentToCreateChild}
        isOpen={!!variantParentToCreateChild}
        onClose={() => setVariantParentToCreateChild(null)}
      />
      {/* Simple / variant_child → sheet genérico */}
      <ProductDetailsSheet
        storeCountry="CO"
        product={
          productToEdit &&
          (getEffectiveKind(productToEdit) === "simple" ||
            getEffectiveKind(productToEdit) === "variant_child")
            ? productToEdit
            : null
        }
        isOpen={
          productToEdit !== null &&
          (getEffectiveKind(productToEdit) === "simple" ||
            getEffectiveKind(productToEdit) === "variant_child")
        }
        onClose={() => setProductToEdit(null)}
      >
        <span className="hidden" />
      </ProductDetailsSheet>

      {/* Packaged → sheet con presentaciones editables */}
      <EditPackagedProductSheet
        product={
          productToEdit && getEffectiveKind(productToEdit) === "packaged"
            ? productToEdit
            : null
        }
        isOpen={
          productToEdit !== null &&
          getEffectiveKind(productToEdit) === "packaged"
        }
        onClose={() => setProductToEdit(null)}
      />

      {/* Bulk → sheet con configuración a granel editable */}
      <EditBulkProductSheet
        product={
          productToEdit && getEffectiveKind(productToEdit) === "bulk"
            ? productToEdit
            : null
        }
        isOpen={
          productToEdit !== null && getEffectiveKind(productToEdit) === "bulk"
        }
        onClose={() => setProductToEdit(null)}
      />

      {/* Variant parent → sheet con variantes editables */}
      <EditVariantParentSheet
        product={
          productToEdit && getEffectiveKind(productToEdit) === "variant_parent"
            ? productToEdit
            : null
        }
        isOpen={
          productToEdit !== null &&
          getEffectiveKind(productToEdit) === "variant_parent"
        }
        onClose={() => setProductToEdit(null)}
      />

      {/* Sección de Errores de Sincronización */}
      {productsWithErrors.length > 0 && (
        <section className="space-y-4 rounded-md border bg-background p-4">
          <div className="flex items-start gap-3">
            <div className="rounded-md bg-amber-100 p-2 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
              <IconAlertTriangle className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">
                {t("sync.failedTitle")}
              </p>
              <p className="text-sm text-muted-foreground">
                {t("sync.pendingCount", { count: productsWithErrors.length })}
              </p>
            </div>
          </div>
          <ItemGroup className="gap-3">
            {productsWithErrors.map((product) => (
              <Item
                key={product.id}
                variant="outline"
                className="rounded-md bg-background"
              >
                <ItemMedia
                  variant={product.image_url ? "image" : "icon"}
                  className={
                    product.image_url
                      ? "rounded-md"
                      : "rounded-md border bg-muted text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                  }
                >
                  {product.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="size-full rounded-md object-cover"
                    />
                  ) : (
                    <IconTag className="size-5" />
                  )}
                </ItemMedia>
                <ItemContent className="min-w-0">
                  <ItemTitle className="w-full truncate">
                    <span className="truncate">{product.name}</span>
                  </ItemTitle>
                  <ItemDescription className="text-amber-700 dark:text-amber-300">
                    {getSyncErrorLabel(product)}
                  </ItemDescription>
                </ItemContent>
                <ItemActions className="ml-auto self-start">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground"
                      >
                        <IconDotsVertical className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() =>
                          performSync(product.id, product.pendingPayload, null)
                        }
                      >
                        <IconRefresh className="size-4" />
                        <span>{t("actions.retry")}</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => removeProduct(product.id)}
                      >
                        <IconPackageOff className="size-4" />
                        <span>{t("actions.discard")}</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </ItemActions>
              </Item>
            ))}
          </ItemGroup>
        </section>
      )}

      {/* Lista Principal */}
      <div className="flex flex-col gap-4">
        <GenericExpandableList
          items={successfulProducts}
          identifier={(p) => p.id}
          actionsLabel={t("list.actionsLabel")}
          actions={[
            {
              label: () => t("actions.edit"),
              icon: () => <IconEdit className="size-4" />,
              onClick: (p) => openDetails(p),
              hidden: (p) => !productPermissions.update || p.is_deleted,
            },
            {
              label: () => t("actions.addStock"),
              icon: () => <IconPackageImport className="size-4" />,
              onClick: (p) => setProductToAddStock(p),
              hidden: (p) =>
                !productPermissions.stockIn ||
                p.is_deleted ||
                !p.tracks_inventory,
            },
            {
              label: () => t("actions.removeStock"),
              icon: () => <IconPackageExport className="size-4" />,
              onClick: (p) => setProductToRemoveStock(p),
              hidden: (p) =>
                !productPermissions.stockOut ||
                p.is_deleted ||
                !p.tracks_inventory ||
                (p.on_hand ?? 0) <= 0,
            },
            {
              label: (p) =>
                p.status === "active"
                  ? t("actions.deactivate")
                  : t("actions.activate"),
              icon: () => <IconPower className="size-4" />,
              onClick: (p) =>
                p.status === "active"
                  ? setProductToToggle(p)
                  : p.product_kind === "variant_child" && p.parent_product_id
                    ? toggleVariantChildStatus({
                        parentId: p.parent_product_id,
                        childId: p.id,
                        currentStatus: p.status,
                      })
                    : toggleStatus(p.id, p.status),
              hidden: (p) => !productPermissions.deactivate || p.is_deleted,
            },
            {
              label: () => t("actions.createVariant"),
              icon: () => <IconPlus className="size-4" />,
              onClick: (p) => setVariantParentToCreateChild(p),
              hidden: (p) =>
                getEffectiveKind(p) !== "variant_parent" ||
                p.is_deleted ||
                !productPermissions.create,
            },
            {
              label: () => t("actions.delete"),
              icon: () => <IconTrash className="size-4" />,
              onClick: (p) => setProductToDelete(p),
              hidden: (p) => !productPermissions.deactivate || p.is_deleted,
              variant: "destructive",
            },
            {
              label: () => t("actions.restore"),
              icon: () => <IconRefresh className="size-4" />,
              onClick: (p) => handleRestoreProduct(p),
              hidden: (p) => !productPermissions.deactivate || !p.is_deleted,
            },
            {
              label: (p) =>
                p.is_visible_public
                  ? t("actions.hideFromPublic")
                  : t("actions.showInPublic"),
              icon: (p) =>
                p.is_visible_public ? (
                  <IconWorldOff className="size-4" />
                ) : (
                  <IconWorldCheck className="size-4" />
                ),
              onClick: (p) =>
                setPublicVisibility(p.id, !(p.is_visible_public ?? false)),
              hidden: (p) =>
                environment === "sandbox" ||
                !productPermissions.update ||
                p.is_deleted,
            },
            {
              label: () => t("actions.createInSandbox"),
              icon: () => <IconCopy className="size-4" />,
              onClick: (p) => setProductToCopyToSandbox(p),
              hidden: (p) =>
                p.is_deleted ||
                environment !== "production" ||
                !productPermissions.create,
            },
          ]}
          mainInfo={{
            title: (p) => p.name,
            subtitle: (p) => {
              const kind = getEffectiveKind(p);
              if (kind === "variant_parent") {
                const variantCount = getVariantChildrenCount(p);
                return t("list.variantCount", { count: variantCount });
              }
              if (kind === "packaged") {
                const active = p.presentations.filter(
                  (pr) => pr.is_active,
                ).length;
                return t("list.presentationCount", { count: active });
              }
              if (kind === "bulk") {
                return getProductUnitLabel(p, t) || t("list.bulkDefault");
              }
              if (kind === "variant_child") {
                const attrs = Object.values(p.variant_attributes ?? {});
                return attrs.length > 0
                  ? attrs.join(" · ")
                  : p.barcode || t("list.noCode");
              }
              return p.barcode || t("list.noCode");
            },
            mobileSubtitle: (p) => {
              const suffix = getPriceSuffix(p, t);
              return suffix
                ? `$${(p.price || 0).toLocaleString()} ${suffix}`
                : `$${(p.price || 0).toLocaleString()}`;
            },
            image: (p) => p.image_url,
            fallbackIcon: (
              <IconTag className="size-5 text-muted-foreground/40" />
            ),
          }}
          columns={[
            {
              label: t("list.columns.price"),
              render: (p) =>
                (() => {
                const suffix = getPriceSuffix(p, t);
                return suffix
                  ? `$${(p.price || 0).toLocaleString()} ${suffix}`
                  : `$${(p.price || 0).toLocaleString()}`;
              })(),
            },
            {
              label: t("list.columns.stock"),
              render: (p) => (
                <span
                  className={cn(
                    "font-medium",
                    p.on_hand < 0
                      ? "text-red-600"
                      : p.on_hand <= 5
                        ? "text-orange-600"
                        : "text-primary",
                  )}
                >
                  {formatStockQuantity(p.on_hand)} {getStockSuffix(p, t)}
                </span>
              ),
            },
            {
              label: t("list.columns.type"),
              render: (p) => {
                const kind = getEffectiveKind(p);
                return (
                  <Badge
                    variant="outline"
                    className={cn("text-xs border-0", KIND_BADGE_CLASS[kind])}
                  >
                    {kindLabel[kind]}
                  </Badge>
                );
              },
            },
          ]}
          statusBadge={(p) => {
            const kind = getEffectiveKind(p);
            const isPending = p.id.startsWith("temp-");
            return (
              <div className="flex flex-wrap items-center gap-1">
                <Badge
                  variant={
                    isPending
                      ? "outline"
                      : p.status === "active"
                        ? "default"
                        : "secondary"
                  }
                  className={isPending ? "animate-pulse" : ""}
                >
                  {isPending
                    ? t("list.status.syncing")
                    : p.status === "active"
                      ? t("list.status.active")
                      : t("list.status.inactive")}
                </Badge>
              </div>
            );
          }}
          renderExpandedChildren={(p) => {
            if (
              p.product_kind === "presentation" &&
              p.presentations.length > 0
            ) {
              return (
                <>
                  <div className="text-xs font-medium text-muted-foreground">
                    {t("list.expanded.presentations")}
                  </div>
                  {p.presentations.map((pres) => (
                    <ExpandableListChild
                      key={pres.id}
                      title={pres.name}
                      image={pres.image_url ?? null}
                      subtitle={[
                        pres.sku ? `SKU ${pres.sku}` : null,
                        `x${pres.unit_factor} ${getProductUnitLabel(p, t)}`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      right={`$${(pres.price ?? 0).toLocaleString()} x ${pres.name}`}
                      badge={
                        <Badge
                          variant="outline"
                          className="text-[10px] border-blue-500/50 text-blue-600 dark:text-blue-400"
                        >
                          {pres.is_active === false
                            ? t("list.expanded.presentationInactive")
                            : t("list.expanded.presentationActive")}
                        </Badge>
                      }
                    />
                  ))}
                </>
              );
            }
            if (p.product_kind === "bulk" && p.bulk_config) {
              const unitCode = p.bulk_config.measure_unit_code;
              const translatedUnit = unitCode
                ? (() => {
                    const key = `unitLabels.${unitCode}`;
                    const tr = t(key);
                    return tr !== key ? tr : unitCode;
                  })()
                : t("list.unitDefault");
              return (
                <>
                  <div className="text-xs font-medium text-muted-foreground">
                    {t("list.expanded.bulkConfig")}
                  </div>
                  <ExpandableListChild
                    title={t("list.expanded.bulkUnit", { unit: translatedUnit })}
                    subtitle={t("list.expanded.bulkDetail", {
                      step: p.bulk_config.quantity_step,
                      min: p.bulk_config.min_quantity,
                      factor: p.bulk_config.stock_unit_factor,
                    })}
                    badge={
                      <Badge
                        variant="outline"
                        className="text-[10px] border-orange-500/50 text-orange-600 dark:text-orange-400"
                      >
                        {p.bulk_config.allows_fraction
                          ? t("list.expanded.bulkFractions")
                          : t("list.expanded.bulkWholeOnly")}
                      </Badge>
                    }
                  />
                </>
              );
            }
            return null;
          }}
          detailGroups={[
            {
              items: [
                { label: t("list.details.sku"), render: (p) => p.sku || "N/A" },
                {
                  label: t("list.details.barcode"),
                  render: (p) => p.barcode || "-",
                },
                {
                  label: t("list.details.category"),
                  render: (p) =>
                    p.category_name || t("list.details.noCategory"),
                },
                {
                  label: t("list.details.hasExpiration"),
                  render: (p) =>
                    p.has_expiration
                      ? t("list.details.yes")
                      : t("list.details.no"),
                },
                {
                  label: t("list.details.publicVisibility"),
                  render: (p) =>
                    p.is_visible_public
                      ? t("list.details.visible")
                      : t("list.details.hidden"),
                },
                {
                  label: t("list.details.totalVariants"),
                  hidden: (p) => getEffectiveKind(p) !== "variant_parent",
                  render: (p) =>
                    String(getVariantChildrenCount(p)),
                },
                {
                  label: t("list.details.baseProduct"),
                  hidden: (p) => getEffectiveKind(p) !== "variant_child",
                  render: (p) =>
                    p.parent_product_name || "-",
                },
              ],
            },
            {
              items: [
                {
                  label: t("list.details.cost"),
                  render: (p) =>
                    productPermissions.viewCost
                      ? p.cost_price
                        ? `$${p.cost_price.toLocaleString()}`
                        : "-"
                      : "—",
                },
                {
                  label: t("list.details.tax"),
                  render: (p) => (p.tax ? `${p.tax}%` : "-"),
                },
                {
                  label: t("list.details.finalPriceWithTax"),
                  render: (p) =>
                    `$${calculateFinalPrice(p.price || 0, p.tax || 0).toLocaleString()}`,
                },
                {
                  label: t("list.details.secondaryPrice"),
                  render: (p) =>
                    p.secondary_price != null
                      ? `$${p.secondary_price.toLocaleString()}`
                      : "-",
                },
                {
                  label: t("list.details.tertiaryPrice"),
                  render: (p) =>
                    p.tertiary_price != null
                      ? `$${p.tertiary_price.toLocaleString()}`
                      : "-",
                },
              ],
            },
            {
              items: [
                {
                  label: t("list.details.created"),
                  render: (p) => formatDateTime(p.created_at),
                },
                {
                  label: t("list.details.updated"),
                  render: (p) => formatDateTime(p.updated_at),
                },
              ],
            },
          ]}
        />
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center pb-6">
          <PaginationTable
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(p) => setPage(p)}
            isLoading={isLoading}
          />
        </div>
      )}
    </div>
  );
}
