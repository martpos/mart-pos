// Actions
export { createProductAction } from "./actions/create-product";
export { createSimpleProductAction } from "./actions/create-simple-product";
export { createPackagedProductAction } from "./actions/create-packaged-product";
export { createBulkProductAction } from "./actions/create-bulk-product";
export { createVariantProductAction } from "./actions/create-variant-product";
export { setProductImageAction } from "./actions/set-product-image";
export {
  updateProductAction,
  type BatchWithStock,
  removeImageProductAction,
  toggleProductStatus,
  setProductDeletedStatusAction,
  setProductPublicVisibilityAction,
  addStockAction,
  removeStockProductAction,
  getBatchesWithStockProduct,
} from "./actions/update-product";
export {
  updatePackagedProductAction,
  type PresentationInput,
  type UpdatePackagedProductProps,
} from "./actions/update-packaged-product";
export {
  updateBulkProductAction,
  type UpdateBulkProductProps,
} from "./actions/update-bulk-product";
export {
  updateVariantProductAction,
  type VariantChildInput,
  type UpdateVariantProductProps,
} from "./actions/update-variant-product";
export { setVariantChildActiveStatusAction } from "./actions/set-variant-child-active-status";
export { restoreVariantChildAction } from "./actions/restore-variant-child";
export { searchProductsPOSAction } from "./actions/search-products-pos";
export { getStockMovementsAction, type StockMovements } from "./actions/get-stock-movements";
export { getDeadStockProductsAction } from "./actions/get-dead-stock-products";
export { getInventoryOverviewAction } from "./actions/get-inventory-overview";
export { getProductsAction } from "./actions/get-products";
export { type MeasureUnit } from "./hooks/use-measure-units";

// Hooks
export { useProductsStore, type Product } from "./hooks/use-products";
export { useProductSearch } from "./hooks/use-product-search";
export type { SellableProduct } from "./hooks/use-product-search";
export { useProductStock } from "./hooks/use-product-stock";
export { useStockMovements, useStockFilters } from "./hooks/use-stock-movements";
export { useCreateProduct } from "./hooks/use-create-product";
export { useUpdateProduct } from "./hooks/use-update-product";
export { useUpdatePackagedProduct } from "./hooks/use-update-packaged-product";
export { useUpdateBulkProduct } from "./hooks/use-update-bulk-product";
export { useUpdateVariantProduct } from "./hooks/use-update-variant-product";
export { useRestoreVariantChild } from "./hooks/use-restore-variant-child";
export { useToggleVariantChildStatus } from "./hooks/use-toggle-variant-child-status";
export {
  useMeasureUnits,
  type BulkUnitOption,
} from "./hooks/use-measure-units";
export { useToggleProductStatus } from "./hooks/use-toggle-product-status";
export { useSetProductDeletedStatus } from "./hooks/use-set-product-deleted-status";
export { useSetProductPublicVisibility } from "./hooks/use-set-product-public-visibility";
export { useRemoveStock } from "./hooks/use-remove-stock";
export { usePOSStockSync, type PendingStockUpdate } from "./hooks/use-pos-stock-sync";
export { uploadProductImageFile, removeProductImageFile } from "./lib/product-image-storage";
export {
  getSandboxProductLimitByStatus,
  useSandboxProductQuota,
  useSandboxProductsCount,
} from "./hooks/use-sandbox-product-quota";

// Components
export { ProductTaxFields } from "./components/product-tax-fields";

// Types
export type {
  ProductKind,
  SellableType,
  VariantAttributes,
  ProductPresentation,
  ProductBulkConfig,
  MeasureUnitCode,
} from "./lib/product-types";
export {
  buildSellableKey,
  normalizeProductKind,
  normalizeMeasureUnitCode,
  normalizeVariantAttributes,
  normalizeProductPresentations,
  normalizeBulkConfig,
  MEASURE_UNIT_CODES,
} from "./lib/product-types";
export {
  CASHIER_STOCK_IN_LIMIT,
  MAX_STOCK_QTY_DECIMALS,
  MAX_STOCK_QTY_VALUE,
  formatStockQuantity,
  formatStockQuantityInput,
  getStockQuantityInputExample,
  getMaxStockInQtyForRole,
  getStockUnitLabel,
  hasValidStockQuantityPrecision,
  isValidStockQuantity,
  normalizeStockQuantity,
  parseStockQuantityInput,
  resolveStockMovementTarget,
  getStockQuantityStepDecimals,
} from "./lib/stock-movement";
export type { StockMovementScope, StockMovementTarget } from "./lib/stock-movement";
