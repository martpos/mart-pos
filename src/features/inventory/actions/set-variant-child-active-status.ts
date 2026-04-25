"use server";

import { createServer } from "@/lib/supabase/server";

export const setVariantChildActiveStatusAction = async ({
  product_id,
  child_id,
  is_active,
  employee_id,
}: {
  product_id: string;
  child_id: string;
  is_active: boolean;
  employee_id: string;
}) => {
  const supabase = await createServer();

  const { error, data } = await supabase.rpc(
    "set_variant_child_active_status_secure",
    {
      p_product_id: product_id,
      p_child_id: child_id,
      p_active: is_active,
      p_employee_id: employee_id,
    },
  );

  return { error, data };
};
