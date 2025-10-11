"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "../hooks/useCartStore";
import { formatCurrency } from "../sidebar-right";
import { printThermalTicket } from "../libs/printThermalTicket";
import { generateInvoicePDF } from "../libs/generateInvoicePDF";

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
  const [saleId, setSaleId] = useState<string | null>(null); // 🧾 Para la venta creada
  const [step, setStep] = useState<"confirm" | "print">("confirm"); // 🪄 Dos pasos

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
        toast.error("💵 El monto recibido es insuficiente.");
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

      toast.success("✅ Venta registrada correctamente");

      clearCart(cashRegisterId);

      // Guardamos el ID de la venta (data devuelve el UUID)
      setSaleId(data);
      setStep("print");
    } catch (err: any) {
      toast.error(`Error al crear la venta: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handlePrintOption = async (format: "ticket" | "pdf") => {
    try {
      toast(
        `🧾 Preparando impresión ${format === "ticket" ? "térmica" : "PDF"}...`
      );

      if (format === "ticket") {
        await printThermalTicket(saleId!);
        toast.success("🖨️ Ticket impreso correctamente");
      } else {
        await generateInvoicePDF(saleId!, currency, locale);
        toast.success("📄 Factura PDF generada");
      }

      setStep("confirm");
      setSaleId(null);
      clearCart(cashRegisterId);
      onClose();
    } catch (err: any) {
      toast.error(`Error al imprimir: ${err.message}`);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        {step === "confirm" && (
          <>
            <DialogHeader>
              <DialogTitle>Confirmar Venta</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-3">
              <p className="text-sm text-muted-foreground">
                Confirma el método de pago y el monto recibido.
              </p>

              <div className="flex justify-between items-center">
                <span>Total a pagar:</span>
                <strong>{formatCurrency(totalToPay, currency, locale)}</strong>
              </div>

              {/* 🧾 Selector de método */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Método de pago</label>
                <div className="flex gap-2">
                  <Button
                    variant={method === "cash" ? "default" : "outline"}
                    onClick={() => setMethod("cash")}
                  >
                    💵 Efectivo
                  </Button>
                  <Button
                    variant={method === "card" ? "default" : "outline"}
                    onClick={() => setMethod("card")}
                  >
                    💳 Tarjeta
                  </Button>
                </div>
              </div>

              {/* 💵 Solo si es efectivo */}
              {method === "cash" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Monto recibido</label>
                  <Input
                    type="number"
                    placeholder="Ej. 50000"
                    value={received}
                    onChange={(e) =>
                      setReceived(
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    min={0}
                  />
                  {received !== "" && (
                    <div className="flex justify-between text-sm">
                      <span>Cambio:</span>
                      <strong
                        className={
                          change < 0 ? "text-red-600" : "text-green-600"
                        }
                      >
                        {formatCurrency(change, currency, locale)}
                      </strong>
                    </div>
                  )}
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button
                onClick={handleConfirmSale}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700"
              >
                {loading ? "Procesando..." : "Confirmar Venta"}
              </Button>
            </DialogFooter>
          </>
        )}

        {step === "print" && (
          <>
            <DialogHeader>
              <DialogTitle>Imprimir factura</DialogTitle>
            </DialogHeader>

            <div className="py-6 space-y-3 text-center">
              <p className="text-muted-foreground">
                Selecciona el formato en el que deseas imprimir o guardar la
                factura.
              </p>
              <div className="flex justify-center gap-3">
                <Button onClick={() => handlePrintOption("ticket")}>
                  🖨️ Ticket Térmico
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handlePrintOption("pdf")}
                >
                  📄 PDF / A4
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
