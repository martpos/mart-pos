"use server";

import { createServer } from "@/lib/supabase/server";

interface CreateProductProps {
  store_id: string;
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
}

const defaultValues: CreateProductProps = {
  image_file: null,
  store_id: "",
  name: "",
  barcode: undefined,
  cost_price: 0,
  has_expiration: false,
  price: 0,
  price2: 0,
  price3: 0,
  sku: undefined,
  tax: 0,
};

export const createProductAction = async (
  product: CreateProductProps = defaultValues,
) => {
  const supabase = await createServer();

  const { data: newProducts, error: newProductError } = await supabase.rpc(
    "create_product",
    {
      p_store_id: product.store_id,
      p_name: product.name,
      p_sku: product.sku,
      p_price: product.price,
      p_secondary_price: product.price2,
      p_tertiary_price: product.price3,
      p_cost_price: product.cost_price,
      p_tax: product.tax,
      p_barcode: product.barcode,
      p_has_expiration: product.has_expiration,
    },
  );

  console.log(product);

  console.log(newProductError);

  const newProduct = newProducts ? newProducts[0] : null;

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
        data: newProduct,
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
          data: newProduct,
          error: imageError,
        };
    }
  }

  return {
    data: newProduct || [],
    error: newProductError,
  };
};
