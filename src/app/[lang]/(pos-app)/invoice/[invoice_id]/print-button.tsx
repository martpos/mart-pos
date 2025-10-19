"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Printer } from "lucide-react";
import { printThermalTicket } from "./libs/printThermalTicket";

export function ClientPrintButton({ data }: { data: any }) {
  const [loading, setLoading] = useState(false);

  async function handlePrint() {
    try {
      setLoading(true);
      await printThermalTicket(data);
    } catch (err) {
      console.error("Error al imprimir ticket:", err);
      alert("No se pudo generar el ticket.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      onClick={handlePrint}
      disabled={loading}
      variant="secondary"
      size="sm"
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin mr-2" /> Generando…
        </>
      ) : (
        <>
          <Printer className="h-4 w-4 mr-2" /> Descargar Ticket
        </>
      )}
    </Button>
  );
}
