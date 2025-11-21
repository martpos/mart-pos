"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function PrintTestButton() {
  const [loading, setLoading] = useState(false);

  const handlePrint = async () => {
    setLoading(true);

    try {
      const res = await fetch("http://localhost:3300/print-test");
      const data = await res.json();

      console.log(data);

      if (!data.ok) {
        alert("Error: " + data.error);
      } else {
        alert("Ticket enviado correctamente");
      }
    } catch (err) {
      console.log(err);
      alert("No se pudo conectar con el Printer Agent.");
    }

    setLoading(false);
  };

  return (
    <Button onClick={handlePrint} disabled={loading}>
      {loading ? "Imprimiendo..." : "Imprimir ticket de prueba"}
    </Button>
  );
}
