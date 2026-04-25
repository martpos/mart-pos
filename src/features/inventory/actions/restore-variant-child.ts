"use server";

import { createServer } from "@/lib/supabase/server";

export interface RestoreVariantChildProps {
  product_id: string;
  child_id: string;
  employee_id: string;
}

export const restoreVariantChildAction = async ({
  product_id,
  child_id,
  employee_id,
}: RestoreVariantChildProps) => {
  const supabase = await createServer();

  const { data, error } = await supabase.rpc("restore_variant_child_secure", {
    p_product_id: product_id,
    p_child_id: child_id,
    p_employee_id: employee_id,
  });

  return { data, error };
};
