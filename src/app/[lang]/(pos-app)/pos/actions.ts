"use server";

import { createServer } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function openCashSessionAction({
  cashRegisterId,
  openingCash,
  pin,
}: {
  cashRegisterId: string;
  openingCash: number;
  pin?: string | null;
}) {
  const supabase = await createServer();

  const { error } = await supabase.rpc("open_cash_session", {
    p_cash_register_id: cashRegisterId,
    p_opening_cash: openingCash,
    p_pin: pin || null,
  });

  if (error) {
    console.error("❌ Error abriendo caja:", error);
    throw new Error(error.message);
  }

  // Opcional: revalida la ruta POS
  revalidatePath("/pos");

  return { success: true };
}

export async function closeCashSessionAction({
  sessionId,
  closingCash,
  pin,
}: {
  sessionId: string;
  closingCash: number;
  pin: string | null;
}) {
  const supabase = await createServer();

  console.log(sessionId);

  const { error } = await supabase.rpc("close_cash_session", {
    p_session_id: sessionId,
    p_closing_cash: closingCash,
    p_pin: pin,
  });

  if (error) {
    console.error("❌ Error cerrando caja:", error);
    throw new Error(error.message);
  }

  revalidatePath("/pos");
  return { success: true };
}
