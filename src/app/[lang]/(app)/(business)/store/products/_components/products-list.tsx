"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import GenericExpandableList from "@/components/pos/expandable-list";
import { GenericListSkeleton } from "@/components/pos/expandable-list-skeleton";
import PaginationTable from "@/components/pos/pagination-table";
import { useCreateProduct } from "@/hooks/pos/use-create-product";
import { Product, useProductsStore } from "@/hooks/pos/use-products";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";
import { useStore } from "@/hooks/pos/use-stores";
import { useToggleProductStatus } from "@/hooks/pos/use-toggle-product-status";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import {
  IconAlertCircle,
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
} from "@tabler/icons-react";
import { useEffect, useMemo, useState } from "react";
import { AddStockSheet } from "./add-stock-modal";
import ProductSheet from "./create-product-modal";
import { ProductDetailsSheet } from "./product-details-sheet";
import { RemoveStockSheet } from "./remove-stock-sheet";
import { ToggleStatusModal } from "./toggle-status-modal";
import { useTranslation } from "react-i18next";

export default function ProductsList() {
  const { t } = useTranslation("app-store-products");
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
  const [productToAddStock, setProductToAddStock] = useState<Product | null>(
    null,
  );
  const [productToRemoveStock, setProductToRemoveStock] =
    useState<Product | null>(null);

  const { toggleStatus, isPending } = useToggleProductStatus();
  const syncErrors = useProductsStore((s) => s.syncErrors);
  const removeProduct = useProductsStore((s) => s.removeProduct);
  const { performSync } = useCreateProduct();
  const activeStoreId = useStore((state) => state.activeStore?.id);
  const { environment } = useActiveStoreEnvironment(activeStoreId);
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(currentEmployee?.role).products;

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
  }, [activeStoreId, environment, _hasHydrated, offset, search, status, fetchProducts]);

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
            storeCountry="CO"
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
        <div className="flex flex-col gap-3 p-4 border-2 border-destructive/20 rounded-xl bg-destructive/5">
          <div className="flex items-center gap-2 px-1">
            <IconAlertCircle className="size-5 text-destructive" />
            <h3 className="font-semibold text-destructive uppercase text-xs tracking-widest">
              {t("sync.failedTitle")}
            </h3>
            <Badge variant="destructive" className="ml-auto">
              {t("sync.pendingCount", { count: productsWithErrors.length })}
            </Badge>
          </div>
          <GenericExpandableList
            columns={[]}
            statusBadge={() => {
              return <div></div>;
            }}
            detailGroups={[]}
            items={productsWithErrors}
            identifier={(p) => p.id}
            mainInfo={{
              title: (p) => p.name,
              subtitle: (p) => syncErrors[p.id] || t("sync.networkError"),
              image: (p) => p.image_url,
              fallbackIcon: <IconTag className="size-5 text-destructive/40" />,
              mobileSubtitle(item) {
                return "";
              },
            }}
            actions={[
              {
                label: () => t("actions.retry"),
                icon: () => <IconRefresh className="size-4" />,
                onClick: (p) => performSync(p.id, p.pendingPayload, null),
              },
              {
                label: () => t("actions.discard"),
                icon: () => <IconPackageOff className="size-4" />,
                onClick: (p) => removeProduct(p.id),
                variant: "destructive",
              },
            ]}
          />
        </div>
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
              hidden: () => !productPermissions.update,
            },
            {
              label: () => t("actions.addStock"),
              icon: () => <IconPackageImport className="size-4" />,
              onClick: (p) => setProductToAddStock(p),
              hidden: () => !productPermissions.stockIn,
            },
            {
              label: () => t("actions.removeStock"),
              icon: () => <IconPackageExport className="size-4" />,
              onClick: (p) => setProductToRemoveStock(p),
              hidden: () => !productPermissions.stockOut,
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
              hidden: () => !productPermissions.deactivate,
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
                  {p.on_hand}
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
                {
                  label: t("list.details.category"),
                  render: (p) => p.category_name || t("list.details.noCategory"),
                },
                {
                  label: t("list.details.cost"),
                  render: (p) =>
                    productPermissions.viewCost
                      ? p.cost_price
                        ? `$${p.cost_price.toLocaleString()}`
                        : "-"
                      : "—",
                },
              ],
            },
            {
              items: [
                {
                  label: t("list.details.finalPriceWithTax"),
                  render: (p) =>
                    `$${calculateFinalPrice(p.price || 0, p.tax || 0).toLocaleString()}`,
                },
                {
                  label: t("list.details.updated"),
                  render: (p) => new Date(p.updated_at).toLocaleDateString(),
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
