"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateRegisterAction(
  registerId: string,
  values: { name: string; is_active: boolean }
) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("cash_registers")
    .update({
      name: values.name,
      is_active: values.is_active,
    })
    .eq("id", registerId);

  if (error) throw new Error(error.message);

  revalidatePath(`/cash-registers/${registerId}`);
}

export async function updatePinAction(
  registerId: string,
  values: { new_pin: string; confirm_pin: string }
) {
  if (!values.new_pin || values.new_pin !== values.confirm_pin) {
    throw new Error("El PIN y la confirmación no coinciden.");
  }

  const supabase = await createClient();

  const { error } = await supabase.rpc("rpc_set_cash_register_pin", {
    p_cash_register: registerId,
    p_new_pin: values.new_pin,
  });

  if (error) throw new Error(error.message);

  revalidatePath(`/cash-registers/${registerId}`);
}
