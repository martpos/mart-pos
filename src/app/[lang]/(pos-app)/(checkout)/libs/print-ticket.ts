"use client";

import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { getError } from "@/lib/errors";
import { redirect } from "next/navigation";

export async function printThermalTicket(saleId: string, locale: string) {
  const supabase = createClient();

  const { data, error } = await supabase.rpc("print_sale_receipt", {
    p_sale_id: saleId,
    p_format: "ticket",
  });

  if (error || !data) {
    const err = getError(error?.message, locale);
    toast.error(err.title, { description: err.detail });
    return false;
  }

  const payload = {
    ...data,
    locale,
    store: {
      name: data.store.name || "No Name",
      address: data.store.address || "No Address",
      phone: data.store.phone || "None",
    },
  };

  try {
    const res = await fetch("http://localhost:3300/print-sale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await res.json();

    if (!result.ok) {
      const err = getError(result.code, locale);
      toast.warning(err.title, {
        description: err.detail,
        action: {
          label: "Settings",
          onClick: () => {
            redirect("/settings");
          },
        },
      });
      return false;
    }

    return true;
  } catch (err: any) {
    const e = getError(
      err.message === "Failed to fetch" ? "FAILED_TO_FETCH" : "",
      locale
    );
    toast.warning(e.title, {
      description: e.detail,
    });
    return false;
  }
}
