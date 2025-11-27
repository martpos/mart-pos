"use client";

import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export async function printThermalTicket(saleId: string, locale: string) {
  const supabase = createClient();

  const { data, error } = await supabase.rpc("print_sale_receipt", {
    p_sale_id: saleId,
    p_format: "ticket",
  });

  console.log(data);

  if (error || !data) {
    toast.error("No se pudieron obtener los datos del ticket.");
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
      toast.error(result.code || "El agente no pudo imprimir.");
      return false;
    }

    toast.success("Ticket enviado a la impresora.");
    return true;
  } catch {
    toast.error("No se pudo comunicar con el agente de impresión.");
    return false;
  }
}
