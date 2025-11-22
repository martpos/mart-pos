"use client";

import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export async function printThermalTicket(saleId: string, locale: string) {
  const supabase = createClient();

  const { data, error } = await supabase.rpc("print_sale_receipt", {
    p_sale_id: saleId,
    p_format: "ticket",
  });

  if (error || !data) {
    toast.error("No se pudieron obtener los datos del ticket.");
    return false;
  }

  // Aquí enviamos la data del RPC + locale
  const payload = {
    ...data,
    locale, // <<< ESTA ES LA CLAVE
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
