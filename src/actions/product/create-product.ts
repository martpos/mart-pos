"use server";

import { createServer } from "@/lib/supabase/server";

interface CreateProductProps {
  store_id: string;
  environment?: "sandbox" | "production";
  image_file: File | null;
  name: string;
  sku?: string;
  price?: number;
  price2?: number;
  price3?: number;
  cost_price?: number;
  barcode?: string;
  tax_code: string;
  tax_type: string;
  tax_rate_manual?: number | null;
  has_expiration?: boolean;
  employee_id: string;
}

function isMissingRpcSignature(error: unknown) {
  const message =
    error && typeof error === "object" && "message" in error
      ? String((error as { message?: unknown }).message ?? "")
      : "";

  return message.includes("Could not find the function");
}

function toNullableNumber(value: unknown) {
  if (value === "" || value === undefined || value === null) return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

function toRequiredNumber(value: unknown) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

const defaultValues: CreateProductProps = {
  image_file: null,
  store_id: "",
  environment: "sandbox",
  name: "",
  barcode: undefined,
  cost_price: 0,
  has_expiration: false,
  price: 0,
  price2: 0,
  price3: 0,
  sku: undefined,
  tax_code: "01",
  tax_type: "vat",
  tax_rate_manual: null,
  employee_id: "",
};

export const createProductAction = async (
  product: CreateProductProps = defaultValues,
) => {
  const supabase = await createServer();

  let newProducts: any[] | null = null;
  let newProductError: any = null;

  const nextArgs = {
    p_barcode: product.barcode,
    p_category_id: null,
    p_cost_price: toNullableNumber(product.cost_price),
    p_employee_id: product.employee_id,
    p_has_expiration: product.has_expiration,
    p_name: product.name,
    p_price: toRequiredNumber(product.price),
    p_secondary_price: toNullableNumber(product.price2),
    p_sku: product.sku,
    p_store_id: product.store_id,
    p_environment: product.environment ?? "sandbox",
    p_tax_code: product.tax_code,
    p_tax_type: product.tax_type,
    p_tax_rate_manual: toNullableNumber(product.tax_rate_manual),
    p_tertiary_price: toNullableNumber(product.price3),
  };

  const nextSignatureResponse = await supabase.rpc(
    "create_product_secure",
    nextArgs,
  );

  if (nextSignatureResponse.error && isMissingRpcSignature(nextSignatureResponse.error)) {
    const legacyResponse = await supabase.rpc("create_product_secure", {
      p_barcode: product.barcode,
      p_category_id: null,
      p_cost_price: toNullableNumber(product.cost_price),
      p_employee_id: product.employee_id,
      p_has_expiration: product.has_expiration,
      p_name: product.name,
      p_price: toRequiredNumber(product.price),
      p_secondary_price: toNullableNumber(product.price2),
      p_sku: product.sku,
      p_store_id: product.store_id,
      p_environment: product.environment ?? "sandbox",
      p_tax: toNullableNumber(product.tax_rate_manual) ?? 0,
      p_tertiary_price: toNullableNumber(product.price3),
    });

    newProducts = legacyResponse.data;
    newProductError = legacyResponse.error;
  } else {
    newProducts = nextSignatureResponse.data;
    newProductError = nextSignatureResponse.error;
  }

  const newProduct = newProducts ? newProducts[0] : null;
  const productEnvironment = product.environment ?? "sandbox";
  const normalizedNewProduct = newProduct
    ? {
        ...newProduct,
        environment: productEnvironment,
      }
    : null;

  const productId = newProduct?.id;

  if (newProductError || !productId) {
    return {
      data: normalizedNewProduct || [],
      error: newProductError,
    };
  }

  const imageFile = product.image_file;

  if (imageFile) {
    const ext = imageFile.name.split(".").pop();
    const path = `${product.store_id}/${productId}/main.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, imageFile, {
        upsert: true,
        contentType: imageFile.type,
      });

    if (uploadError) {
      return {
        data: normalizedNewProduct,
        error: uploadError,
      };
    } else {
      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(path);

      const { error: imageError } = await supabase.rpc("set_product_image", {
        p_product_id: productId,
        p_image_url: data.publicUrl,
      });

      if (imageError)
        return {
          data: normalizedNewProduct,
          error: imageError,
        };
    }
  }

  return {
    data: normalizedNewProduct || [],
    error: newProductError,
  };
};
