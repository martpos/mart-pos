"use server";

import { createServer } from "@/lib/supabase/server";
import { cache } from "react";

export const getStoresAction = cache(async () => {
  const supabase = await createServer();

  const { data, error } = await supabase
    .rpc("get_user_stores")
    .select(
      "id, name, logo_url, is_active, is_owner, name_employee, employee_id, employee_role, requieres_pin_cash_register",
    );

  console.log(error);

  return { error, data: data || [] };
});
