"use server";

import { createServer } from "@/lib/supabase/server";
import { cache } from "react";

export const getStoresAction = cache(async () => {
  const supabase = await createServer();

  const { data, error } = await supabase
    .rpc("get_user_stores")
    .select(
      "id, name, logo_url, country, city, address, phone, timezone, locale, postal_code, latitude, longitude, currency_code, is_active, is_owner, name_employee, employee_id, employee_role, requieres_pin_cash_register",
    );

  return { error, data: data || [] };
});
