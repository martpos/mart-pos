"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Printer } from "lucide-react";
import { printThermalTicket } from "./libs/printThermalTicket";
import { useTranslation } from "react-i18next";

export function ClientPrintButton({ data }: { data: any }) {
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation("invoice");
  const thermalTicketT = useTranslation("thermal-ticket");

  async function handlePrint() {
    try {
      setLoading(true);
      await printThermalTicket({
        ...data,
        t: thermalTicketT.t,
        lang: thermalTicketT.i18n.language,
      });
    } catch (err) {
      console.log("Error al imprimir ticket:", err);
      alert(t("print.error"));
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
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
          {t("print.loading")}
        </>
      ) : (
        <>
          <Printer className="h-4 w-4 mr-2" />
          {t("print.button")}
        </>
      )}
    </Button>
  );
}
