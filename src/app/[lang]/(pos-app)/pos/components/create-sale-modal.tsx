"use client";

import { useId, useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "../hooks/useCartStore";
import { formatCurrency } from "../sidebar-right";
import { printThermalTicket } from "../libs/printThermalTicket";
import { generateInvoicePDF } from "../libs/generateInvoicePDF";
import { FileText, Printer } from "lucide-react";
import { useQueryState } from "nuqs";
import { IconCash, IconCreditCard } from "@tabler/icons-react";
import { Label } from "@/components/ui/label";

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
  const [receiptType, setReceiptType] = useState<"ticket" | "pdf">("ticket");
  const [, setSearchValue] = useQueryState("search");

  const totalToPay = total(cashRegisterId);
  const id = useId();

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

      if (receiptType === "ticket") {
        printThermalTicket(data);
        toast.success("Ticket impreso correctamente");
      } else {
        generateInvoicePDF(data, currency, locale);
        toast.success("Factura PDF generada");
      }

      clearCart(cashRegisterId);
      setSearchValue("");
      onClose();
    } catch (err: any) {
      toast.error(`Error al crear la venta: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md border-border/40">
        <DialogHeader>
          <DialogTitle className="text-xl font-medium">
            Confirmar Venta
          </DialogTitle>
          <DialogDescription>
            Selecciona el tipo de recibo y método de pago para completar la
            venta.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Total */}
          <div className="flex justify-between items-center py-3 px-4 bg-muted/30 rounded-lg border border-border/40">
            <span className="text-sm text-muted-foreground">Total a pagar</span>
            <strong className="text-lg font-semibold">
              {formatCurrency(totalToPay, currency, locale)}
            </strong>
          </div>
          {/* Tipo de recibo - SELECT */}
          <div className="space-y-2">
            <Label>Tipo de recibo</Label>
            <Select
              value={receiptType}
              onValueChange={(val) => setReceiptType(val as "ticket" | "pdf")}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona un tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ticket">
                  <div className="flex items-center gap-2">
                    <Printer className="h-4 w-4 text-primary" />
                    Ticket térmico
                  </div>
                </SelectItem>
                <SelectItem value="pdf">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    Factura PDF
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Método de pago */}
          <div className="space-y-3">
            <RadioGroup
              className="grid grid-cols-2 gap-3"
              value={method}
              onValueChange={(val) => setMethod(val as "cash" | "card")}
            >
              {/* Efectivo */}
              <div className="relative flex cursor-pointer flex-col items-center gap-2 rounded-md border border-input px-2 bg-card py-3 text-center shadow-xs transition-all has-data-[state=checked]:border-primary/30 dark:has-data-[state=checked]:border-primary/50 has-data-[state=checked]:ring-ring">
                <RadioGroupItem
                  id={`${id}-cash`}
                  value="cash"
                  className="sr-only"
                />
                <IconCash className="opacity-70" size={22} aria-hidden="true" />
                <label
                  htmlFor={`${id}-cash`}
                  className="cursor-pointer text-xs font-medium text-foreground after:absolute after:inset-0"
                >
                  Efectivo
                </label>
              </div>

              {/* Tarjeta */}
              <div className="relative flex cursor-pointer flex-col items-center gap-2 rounded-md border border-input px-2 bg-card py-3 text-center shadow-xs transition-all has-data-[state=checked]:border-primary/30 dark:has-data-[state=checked]:border-primary/50 has-data-[state=checked]:ring-ring">
                <RadioGroupItem
                  id={`${id}-card`}
                  value="card"
                  className="sr-only"
                />
                <IconCreditCard
                  className="opacity-70"
                  size={22}
                  aria-hidden="true"
                />
                <label
                  htmlFor={`${id}-card`}
                  className="cursor-pointer text-xs font-medium text-foreground after:absolute after:inset-0"
                >
                  Tarjeta
                </label>
              </div>
            </RadioGroup>
          </div>

          {/* Monto recibido */}
          {method === "cash" && (
            <div className="space-y-3">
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
              />
              {received !== "" && (
                <div className="flex justify-between items-center py-2 px-3 bg-muted/20 rounded-md border border-border/30">
                  <span className="text-sm text-muted-foreground">Cambio</span>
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
          <Button variant="outline" onClick={onClose} className="flex-1">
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
      </DialogContent>
    </Dialog>
  );
}
