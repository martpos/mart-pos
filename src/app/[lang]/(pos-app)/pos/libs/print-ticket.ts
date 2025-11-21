"use client";

import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export async function printThermalTicket(saleId: string) {
  const supabase = createClient();
  // 1) Obtener datos del ticket desde Supabase RPC
  const { data, error } = await supabase.rpc("print_sale_receipt", {
    p_sale_id: saleId,
    p_format: "ticket",
  });

  if (error || !data) {
    toast.error("No se pudieron obtener los datos del ticket.");
    return false;
  }

  // 2) Enviar al agente local
  try {
    const res = await fetch("http://localhost:3300/print-sale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (!result.ok) {
      toast.error(result.error || "El agente no pudo imprimir.");
      return false;
    }

    toast.success("Ticket enviado a la impresora.");
    return true;
  } catch (err: any) {
    console.log(err);
    toast.error("No se pudo comunicar con el agente de impresión.");
    return false;
  }
}
