"use server";

import { createServer } from "@/lib/supabase/server";

interface UpdateProductProps {
  store_id: string;
  employee_id: string;
  image_file: File | null;
  id: string;
  name: string;
  sku?: string;
  price?: number;
  secondary_price?: number;
  tertiary_price?: number;
  cost_price?: number;
  barcode?: string;
  tax_code: string | null;
  tax_type: string;
  tax_rate_manual?: number | null;
  category_id?: string | null;
  description?: string | null;
  image_url?: string | null;
  inventory_unit_label?: string | null;
  has_expiration?: boolean | null;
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

const defaultValues: UpdateProductProps = {
  image_file: null,
  store_id: "",
  employee_id: "",
  id: "",
  name: "",
  barcode: undefined,
  cost_price: 0,
  price: 0,
  secondary_price: 0,
  tertiary_price: 0,
  sku: undefined,
  tax_code: null,
  tax_type: "vat",
  tax_rate_manual: null,
};

export type BatchWithStock = {
  batch_id: string;
  product_id: string;
  expiration_date: string | null;
  quantity: number;
};

export const updateProductAction = async (
  product: UpdateProductProps = defaultValues,
) => {
  const supabase = await createServer();

  const { error: updateProductError, data: updateProductData } =
    await supabase.rpc("update_product_secure", {
      p_product_id: product.id,
      p_employee_id: product.employee_id,
      p_name: product.name,
      p_sku: product.sku || null,
      p_category_id: product.category_id ?? null,
      p_price: toRequiredNumber(product.price),
      p_secondary_price: toNullableNumber(product.secondary_price),
      p_tertiary_price: toNullableNumber(product.tertiary_price),
      p_cost_price: toNullableNumber(product.cost_price),
      p_barcode: product.barcode || null,
      p_tax_code: product.tax_code,
      p_tax_type: product.tax_type,
      p_tax_rate_manual: toNullableNumber(product.tax_rate_manual),
      p_inventory_unit_label: product.inventory_unit_label ?? null,
      p_description: product.description ?? null,
      p_image_url: product.image_url ?? null,
      p_has_expiration:
        product.has_expiration === null || product.has_expiration === undefined
          ? null
          : product.has_expiration,
    });

  if (updateProductError) {
    return {
      data: updateProductData,
      error: updateProductError,
    };
  }

  const imageFile = product.image_file;

  if (imageFile) {
    const ext = imageFile.name.split(".").pop();
    const path = `${product.store_id}/${product.id}/main.${ext}`;

    const { error: uploadImageError } = await supabase.storage
      .from("product-images")
      .upload(path, imageFile, {
        upsert: true,
        contentType: imageFile.type,
      });

    if (uploadImageError) {
      return {
        error: uploadImageError,
        data: updateProductData,
      };
    }

    const { data } = supabase.storage.from("product-images").getPublicUrl(path);

    const bustedUrl = `${data.publicUrl}?v=${Date.now()}`;

    const { error: ErrorSetImage } = await supabase.rpc("set_product_image", {
      p_product_id: product.id,
      p_image_url: bustedUrl,
    });

    if (ErrorSetImage) {
      return {
        error: ErrorSetImage,
        data: updateProductData,
      };
    }

    return {
      data: updateProductData,
      error: null,
    };
  }

  return {
    error: updateProductError,
    data: updateProductData,
  };
};

export const removeImageProductAction = async ({
  image_url,
  product_id,
}: {
  image_url: string | null;
  product_id: string;
}) => {
  const supabase = await createServer();

  if (!image_url) return;

  try {
    const path = image_url
      .split("/storage/v1/object/public/product-images/")[1]
      .split("?")[0];

    const { error: deleteImageError, data: deleteImageData } =
      await supabase.storage.from("product-images").remove([path]);

    if (deleteImageError) {
      return {
        error: deleteImageError,
        data: deleteImageData,
      };
    }

    const { error: setImageError, data: setImageData } = await supabase.rpc(
      "set_product_image",
      {
        p_product_id: product_id,
        p_image_url: null,
      },
    );

    if (setImageError) {
      return {
        error: setImageError,
        data: setImageData,
      };
    }

    return {
      error: null,
      data: setImageData,
    };
  } catch (error) {
    return {
      data: null,
      error,
    };
  }
};

export const toggleProductStatus = async ({
  is_active,
  product_id,
  employee_id,
}: {
  product_id: string;
  is_active: boolean;
  employee_id: string;
}) => {
  const supabase = await createServer();

  const { error, data } = await supabase.rpc("set_product_active_status", {
    p_product_id: product_id,
    p_active: !is_active,
    p_employee_id: employee_id,
  });

  return {
    error,
    data,
  };
};

export const setProductPublicVisibilityAction = async ({
  product_id,
  is_visible,
  employee_id,
}: {
  product_id: string;
  is_visible: boolean;
  employee_id: string;
}) => {
  const supabase = await createServer();

  const { error, data } = await supabase.rpc("set_product_public_visibility", {
    p_product_id: product_id,
    p_employee_id: employee_id,
    p_visible: is_visible,
  });

  return { error, data };
};

export const setProductDeletedStatusAction = async ({
  product_id,
  is_deleted,
  employee_id,
}: {
  product_id: string;
  is_deleted: boolean;
  employee_id: string;
}) => {
  const supabase = await createServer();

  const { error, data } = await supabase.rpc("set_product_deleted_status", {
    p_product_id: product_id,
    p_is_deleted: is_deleted,
    p_employee_id: employee_id,
  });

  return {
    error,
    data,
  };
};

interface AddStockProps {
  product_id: string;
  store_id: string;
  environment: "sandbox" | "production";
  qty: number;
  cost?: number | null;
  has_expiration: boolean;
  expiration_date?: string | null;
  employee_id: string;
}

export const addStockAction = async ({
  product_id,
  store_id,
  environment,
  qty,
  cost,
  has_expiration,
  expiration_date,
  employee_id,
}: AddStockProps) => {
  const supabase = await createServer();

  if (qty <= 0) {
    return { error: { message: "La cantidad debe ser mayor a 0" } };
  }

  if (has_expiration && !expiration_date) {
    return {
      error: {
        message: "La fecha de vencimiento es obligatoria para este producto",
      },
    };
  }

  try {
    const { error, data } = has_expiration
      ? await supabase.rpc("create_product_stock_in_with_expiration", {
          p_store_id: store_id,
          p_product_id: product_id,
          p_environment: environment,
          p_qty: qty,
          p_expiration_date: expiration_date,
          p_cost: cost ?? null,
          p_employee_id: employee_id,
        })
      : await supabase.rpc("create_product_stock_in", {
          p_store_id: store_id,
          p_product_id: product_id,
          p_environment: environment,
          p_qty: qty,
          p_cost: cost ?? null,
          p_employee_id: employee_id,
        });

    if (error) {
      return { error, data: null };
    }

    return { error: null, data };
  } catch (err: any) {
    return {
      error: { message: err.message || "Error inesperado al agregar stock" },
      data: null,
    };
  }
};

interface RemoveStockProductProps {
  store_id: string;
  product_id: string;
  environment: "sandbox" | "production";
  qty: number;
  reason?: string;
  batch_id?: string;
  employee_id: string;
}

export const removeStockProductAction = async ({
  batch_id,
  product_id,
  store_id,
  environment,
  qty,
  reason,
  employee_id,
}: RemoveStockProductProps) => {
  const supabase = await createServer();
  try {
    const { data, error } = batch_id
      ? await supabase.rpc("create_product_stock_out_from_batch", {
          p_store_id: store_id,
          p_batch_id: batch_id,
          p_environment: environment,
          p_qty: Number(qty),
          p_reason: reason?.trim() || null,
          p_employee_id: employee_id,
        })
      : await supabase.rpc("create_product_stock_out", {
          p_store_id: store_id,
          p_product_id: product_id,
          p_environment: environment,
          p_qty: qty,
          p_reason: reason?.trim() || null,
          p_employee_id: employee_id,
        });

    if (error) {
      return { error, data: null };
    }

    return { error: null, data };
  } catch (err: any) {
    return {
      error: { message: err.message || "Error inesperado al quitar stock" },
      data: null,
    };
  }
};

export const getBatchesWithStockProduct = async ({
  store_id,
  environment,
  product_id,
}: {
  store_id: string;
  environment: "sandbox" | "production";
  product_id?: string;
}) => {
  const supabase = await createServer();

  try {
    const { data, error } = await supabase.rpc<
      "get_batches_with_stock",
      BatchWithStock[]
    >("get_batches_with_stock", {
      p_store_id: store_id,
      p_environment: environment,
      p_product_id: product_id || null,
    });

    if (error) {
      return { error, data: null };
    }

    return { error: null, data };
  } catch (err: any) {
    return {
      error: { message: err.message || "Error inesperado" },
      data: null,
    };
  }
};
