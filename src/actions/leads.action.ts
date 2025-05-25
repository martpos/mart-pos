"use server";

import { supabase } from "@/lib/supabase";

export async function leadsAction(values: FormData) {
  const { data, error } = await supabase
    .from("leads")
    .insert([{ email: values.get("email") }])
    .select();

  if (error) {
    console.error("Error inserting lead:", error.message);
    return {
      error: error,
      data: null,
    };
  }
  if (data) {
    console.log("Lead inserted successfully:", data);
    return {
      error: null,
      data: data,
    };
  }
}
