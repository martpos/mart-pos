"use server";

import {
  createBulkProductAction,
} from "./create-bulk-product";
import {
  createPackagedProductAction,
} from "./create-packaged-product";
import {
  defaultCreateProductValues,
  type CreateProductProps,
} from "./create-product.shared";
import {
  createSimpleProductAction,
} from "./create-simple-product";
import {
  createVariantProductAction,
} from "./create-variant-product";

export type {
  CreateProductKind,
  CreateProductProps,
  CreatePackagedPresentationInput,
  CreateVariantChildInput,
} from "./create-product.shared";

export async function createProductAction(
  product: CreateProductProps = defaultCreateProductValues,
) {
  const kind = product.kind ?? "simple";

  if (kind === "packaged") {
    return createPackagedProductAction(product);
  }

  if (kind === "bulk") {
    return createBulkProductAction(product);
  }

  if (kind === "variant") {
    return createVariantProductAction(product);
  }

  return createSimpleProductAction(product);
}
