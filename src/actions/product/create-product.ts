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
  tax?: number;
  has_expiration?: boolean;
  employee_id: string;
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
  tax: 0,
  employee_id: "",
};

export const createProductAction = async (
  product: CreateProductProps = defaultValues,
) => {
  const supabase = await createServer();

  const { data: newProducts, error: newProductError } = await supabase.rpc(
    "create_product_secure",
    {
      p_barcode: product.barcode,
      p_category_id: null,
      p_cost_price: product.cost_price,
      p_employee_id: product.employee_id,
      p_has_expiration: product.has_expiration,
      p_name: product.name,
      p_price: product.price,
      p_secondary_price: product.price2,
      p_sku: product.sku,
      p_store_id: product.store_id,
      p_environment: product.environment ?? "sandbox",
      p_tax: product.tax,
      p_tertiary_price: product.price3,
    },
  );

  const newProduct = newProducts ? newProducts[0] : null;
  const productEnvironment = product.environment ?? "sandbox";
  const normalizedNewProduct = newProduct
    ? {
        ...newProduct,
        environment: productEnvironment,
      }
    : null;

  const productId = newProduct?.id;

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
