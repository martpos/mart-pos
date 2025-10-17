"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "../hooks/useCartStore";
import { formatCurrency } from "../sidebar-right";
import { printThermalTicket } from "../libs/printThermalTicket";
import { generateInvoicePDF } from "../libs/generateInvoicePDF";
import {
  Banknote,
  CreditCard,
  Printer,
  FileText,
  ArrowRight,
} from "lucide-react";
import { useQueryState } from "nuqs";

export function CreateSaleModal({
  open,
  onClose,
  storeId,
  cashRegisterId,
  sessionId,
  currency = "USD",
  locale = "es",
}: {
  open: boolean;
  onClose: () => void;
  storeId: string;
  cashRegisterId: string;
  sessionId: string;
  currency?: string;
  locale?: string;
}) {
  const supabase = createClient();
  const { items, total, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState<"cash" | "card">("cash");
  const [received, setReceived] = useState<number | "">("");
  const [saleId, setSaleId] = useState<string | null>(null);
  const [step, setStep] = useState<"confirm" | "print">("confirm");
  const [, setSearchValue] = useQueryState("search");

  const totalToPay = total(cashRegisterId);

  const change =
    method === "cash" && received !== "" && !isNaN(Number(received))
      ? Number(received) - totalToPay
      : 0;

  const handleConfirmSale = async () => {
    try {
      if (
        method === "cash" &&
        (received === "" || Number(received) < totalToPay)
      ) {
        toast.error("El monto recibido es insuficiente.");
        return;
      }

      setLoading(true);

      const cartItems = items[cashRegisterId]?.map((item) => ({
        product_id: item.id,
        qty: item.quantity,
        unit_price: item.price,
        discount: 0,
        tax: item.price * (item.tax / 100) * item.quantity,
        name: item.name,
      }));

      const { data, error } = await supabase.rpc("create_sale", {
        p_store_id: storeId,
        p_cash_session_id: sessionId,
        p_items: cartItems,
        p_method: method,
        p_amount: totalToPay,
      });

      if (error) throw error;

      toast.success("Venta registrada correctamente");

      clearCart(cashRegisterId);

      setSaleId(data);
      setStep("print");
    } catch (err: any) {
      toast.error(`Error al crear la venta: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handlePrintOption = async (format: "ticket" | "pdf") => {
    if (saleId) {
      try {
        if (format === "ticket") {
          printThermalTicket(saleId!);
          toast.success("Ticket impreso correctamente");
        } else {
          generateInvoicePDF(saleId!, currency, locale);
          toast.success("Factura PDF generada");
        }

        setStep("confirm");
        setSaleId(null);
        clearCart(cashRegisterId);
        setSearchValue("");
        onClose();
      } catch (err: any) {
        toast.error(`Error al imprimir: ${err.message}`);
      }
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={() => {
        handlePrintOption("ticket");
        onClose();
      }}
    >
      <DialogContent className="max-w-md border-border/40">
        {step === "confirm" && (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-medium">
                Confirmar Venta
              </DialogTitle>
              <DialogDescription>
                Confirma el método de pago y el monto recibido para completar la
                transacción.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <div className="flex justify-between items-center py-3 px-4 bg-muted/30 rounded-lg border border-border/40">
                <span className="text-sm text-muted-foreground">
                  Total a pagar
                </span>
                <strong className="text-lg font-semibold">
                  {formatCurrency(totalToPay, currency, locale)}
                </strong>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground">
                  Método de pago
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant={method === "cash" ? "default" : "outline"}
                    onClick={() => setMethod("cash")}
                    className="h-auto py-4 flex flex-col items-center gap-2"
                  >
                    <Banknote className="h-5 w-5" />
                    <span className="text-sm">Efectivo</span>
                  </Button>
                  <Button
                    variant={method === "card" ? "default" : "outline"}
                    onClick={() => setMethod("card")}
                    className="h-auto py-4 flex flex-col items-center gap-2"
                  >
                    <CreditCard className="h-5 w-5" />
                    <span className="text-sm">Tarjeta</span>
                  </Button>
                </div>
              </div>

              {method === "cash" && (
                <div className="space-y-3">
                  <label className="text-sm font-medium text-foreground">
                    Monto recibido
                  </label>
                  <Input
                    type="number"
                    placeholder="Ingrese el monto"
                    value={received}
                    onChange={(e) =>
                      setReceived(
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    min={0}
                    className="h-11"
                  />
                  {received !== "" && (
                    <div className="flex justify-between items-center py-2 px-3 bg-muted/20 rounded-md border border-border/30">
                      <span className="text-sm text-muted-foreground">
                        Cambio
                      </span>
                      <strong
                        className={
                          change < 0
                            ? "text-red-600 dark:text-red-400"
                            : "text-green-600 dark:text-green-400"
                        }
                      >
                        {formatCurrency(change, currency, locale)}
                      </strong>
                    </div>
                  )}
                </div>
              )}
            </div>

            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1 bg-transparent"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleConfirmSale}
                disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800"
              >
                {loading ? "Procesando..." : "Confirmar Venta"}
              </Button>
            </DialogFooter>
          </>
        )}

        {step === "print" && (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-medium">
                Imprimir Factura
              </DialogTitle>
              <DialogDescription>
                Selecciona el formato en el que deseas imprimir o guardar la
                factura.
              </DialogDescription>
            </DialogHeader>

            <div className="py-6 space-y-6">
              <div className="grid grid-cols-1 gap-3">
                <Button
                  onClick={() => handlePrintOption("ticket")}
                  className="h-auto py-4 justify-start gap-3"
                  variant="outline"
                >
                  <div className="flex items-center justify-center h-10 w-10 rounded-md bg-primary/10">
                    <Printer className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-medium">Ticket Térmico</div>
                    <div className="text-xs text-muted-foreground">
                      Impresión rápida en formato compacto
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handlePrintOption("pdf")}
                  className="h-auto py-4 justify-start gap-3"
                >
                  <div className="flex items-center justify-center h-10 w-10 rounded-md bg-primary/10">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-medium">Factura PDF</div>
                    <div className="text-xs text-muted-foreground">
                      Documento completo en formato A4
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
