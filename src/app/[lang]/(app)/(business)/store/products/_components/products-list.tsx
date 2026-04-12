"use client";

import { ExpandableList as GenericExpandableList, ExpandableListSkeleton as GenericListSkeleton, PaginationTable } from "@features/pos";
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
import { useCreateProduct, useProductsStore, useSetProductDeletedStatus, useSetProductPublicVisibility, useToggleProductStatus, type Product } from "@features/inventory";
import { usePOSSession, getRolePermissionPolicy } from "@features/pos";
import { useActiveStoreEnvironment, useStore, useStoreDateFormatter } from "@features/stores";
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
import { CreateProductInSandboxModal } from "./create-product-in-sandbox-modal";
import ProductSheet from "./create-product-modal";
import { DeleteProductModal } from "./delete-product-modal";
import { ProductDetailsSheet } from "./product-details-sheet";
import { RemoveStockSheet } from "./remove-stock-sheet";
import { ToggleStatusModal } from "./toggle-status-modal";

export default function ProductsList() {
  const { t } = useTranslation("app-store-products");
  const { formatDateOnly, formatDateTime } = useStoreDateFormatter();
  const {
    isLoading,
    _hasHydrated,
    totalCount,
    limit,
    offset,
    setPage,
    search,
    status,
    searchProducts,
    allProducts,
    paginatedProducts,
    fetchProducts,
    syncScope,
    setSearch,
  } = useProductsStore();

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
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

  const { toggleStatus, isPending } = useToggleProductStatus();
  const { setDeletedStatus, isPending: isDeleting } = useSetProductDeletedStatus();
  const { setPublicVisibility } = useSetProductPublicVisibility();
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
    return paginatedProducts.filter(
      (p) => !p.id.startsWith("temp-") || !syncErrors[p.id],
    );
  }, [paginatedProducts, syncErrors]);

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
    setSelectedProduct(product);
    setIsSheetOpen(true);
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

  const showEmpty = paginatedProducts.length === 0 && !isLoading;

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
          if (productToToggle)
            toggleStatus(productToToggle.id, productToToggle.status);
          setProductToToggle(null);
        }}
        isPending={isPending}
      />
      <DeleteProductModal
        product={productToDelete}
        onClose={() => setProductToDelete(null)}
        onConfirm={async () => {
          if (productToDelete) {
            await setDeletedStatus(productToDelete.id, true);
          }
          setProductToDelete(null);
        }}
        isPending={isDeleting}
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
      <ProductDetailsSheet
        storeCountry="CO"
        product={selectedProduct}
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
      >
        <span className="hidden" />
      </ProductDetailsSheet>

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
              hidden: (p) => !productPermissions.stockIn || p.is_deleted,
            },
            {
              label: () => t("actions.removeStock"),
              icon: () => <IconPackageExport className="size-4" />,
              onClick: (p) => setProductToRemoveStock(p),
              hidden: (p) =>
                !productPermissions.stockOut ||
                p.is_deleted ||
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
                  : toggleStatus(p.id, p.status),
              hidden: (p) => !productPermissions.deactivate || p.is_deleted,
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
              onClick: (p) => setDeletedStatus(p.id, false),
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
              onClick: (p) => setPublicVisibility(p.id, !(p.is_visible_public ?? false)),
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
            subtitle: (p) => p.barcode || t("list.noCode"),
            mobileSubtitle: (p) => `$${(p.price || 0).toLocaleString()}`,
            image: (p) => p.image_url,
            fallbackIcon: (
              <IconTag className="size-5 text-muted-foreground/40" />
            ),
          }}
          columns={[
            {
              label: t("list.columns.price"),
              render: (p) => `$${(p.price || 0).toLocaleString()}`,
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
                  {p.on_hand.toLocaleString()}
                </span>
              ),
            },
          ]}
          statusBadge={(p) => (
            <Badge
              variant={
                p.id.startsWith("temp-")
                  ? "outline"
                  : p.status === "active"
                    ? "default"
                    : "secondary"
              }
              className={p.id.startsWith("temp-") ? "animate-pulse" : ""}
            >
              {p.id.startsWith("temp-")
                ? t("list.status.syncing")
                : p.status === "active"
                  ? t("list.status.active")
                  : t("list.status.inactive")}
            </Badge>
          )}
          detailGroups={[
            {
              items: [
                { label: t("list.details.sku"), render: (p) => p.sku || "N/A" },
                { label: t("list.details.barcode"), render: (p) => p.barcode || "-" },
                { label: t("list.details.category"), render: (p) => p.category_name || t("list.details.noCategory") },
                { label: t("list.details.hasExpiration"), render: (p) => p.has_expiration ? t("list.details.yes") : t("list.details.no") },
                { label: t("list.details.publicVisibility"), render: (p) => p.is_visible_public ? t("list.details.visible") : t("list.details.hidden") },
              ],
            },
            {
              items: [
                { label: t("list.details.cost"), render: (p) => productPermissions.viewCost ? (p.cost_price ? `$${p.cost_price.toLocaleString()}` : "-") : "—" },
                { label: t("list.details.tax"), render: (p) => p.tax ? `${p.tax}%` : "-" },
                { label: t("list.details.finalPriceWithTax"), render: (p) => `$${calculateFinalPrice(p.price || 0, p.tax || 0).toLocaleString()}` },
                { label: t("list.details.secondaryPrice"), render: (p) => p.secondary_price != null ? `$${p.secondary_price.toLocaleString()}` : "-" },
                { label: t("list.details.tertiaryPrice"), render: (p) => p.tertiary_price != null ? `$${p.tertiary_price.toLocaleString()}` : "-" },
              ],
            },
            {
              items: [
                { label: t("list.details.created"), render: (p) => formatDateTime(p.created_at) },
                { label: t("list.details.updated"), render: (p) => formatDateTime(p.updated_at) },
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
