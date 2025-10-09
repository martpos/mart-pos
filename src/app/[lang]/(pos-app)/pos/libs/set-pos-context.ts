"use server";

import { cookies } from "next/headers";

export async function setPosContext(storeId: string, cashRegisterId?: string) {
  const cookieStore = await cookies();
  cookieStore.set("pos_store_id", storeId, { path: "/", httpOnly: false });
  if (cashRegisterId) {
    cookieStore.set("pos_cash_register_id", cashRegisterId, {
      path: "/",
      httpOnly: false,
    });
  }
}
