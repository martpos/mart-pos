"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { IconCash, IconCreditCard } from "@tabler/icons-react";
import { IconFileText, IconPrinter } from "@tabler/icons-react";
import { useQueryState } from "nuqs";
import { useId, useState } from "react";
import { toast } from "sonner";
import { useCartStore } from "../../../../../hooks/use-cart-checkout";
import { formatCurrency } from "../../../../../libs/format-currency";
import { generateInvoicePDF } from "../../../../../libs/generate-invoice-pdf";
import { printThermalTicket } from "../../../../../libs/print-ticket";
import { useTranslation } from "react-i18next";
import { getError } from "@/lib/errors";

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
  const { t } = useTranslation("checkout");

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
        toast.error(t("createSale.errors.insufficientAmount"));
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

      /* ----------------------------
        ✨ Manejo de error semántico
    -----------------------------*/
      if (error) {
        const err = getError(error.message, locale);
        toast.error(err.title, { description: err.detail });
        setLoading(false);
        return;
      }

      /* ----------------------------
        ÉXITO
    -----------------------------*/
      toast.success(t("createSale.success.saleCreated"));

      if (receiptType === "ticket") {
        printThermalTicket(data, locale);
      } else {
        generateInvoicePDF(data, currency, locale);
      }

      clearCart(cashRegisterId);
      setSearchValue("");
      onClose();
    } catch (err: any) {
      /* ----------------------------
        ✨ Manejo de error inesperado
    -----------------------------*/
      const e = getError(err.message, locale);
      toast.error(e.title, { description: e.detail });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md border-border/40">
        <DialogHeader>
          <DialogTitle className="text-xl font-medium">
            {t("createSale.title")}
          </DialogTitle>

          <DialogDescription>{t("createSale.description")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Total */}
          <div className="flex justify-between items-center py-3 px-4 bg-muted/30 rounded-lg border border-border/40">
            <span className="text-sm text-muted-foreground">
              {t("createSale.totalToPay")}
            </span>
            <strong className="text-lg font-semibold">
              {formatCurrency(totalToPay, currency, locale)}
            </strong>
          </div>

          {/* Tipo de recibo */}
          <div className="space-y-2">
            <Label>{t("createSale.receiptType")}</Label>

            <Select
              value={receiptType}
              onValueChange={(val) => setReceiptType(val as "ticket" | "pdf")}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("createSale.receiptType")} />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="ticket">
                  <div className="flex items-center gap-2">
                    <IconPrinter className="h-4 w-4 text-primary" />
                    {t("createSale.receiptTicket")}
                  </div>
                </SelectItem>

                <SelectItem value="pdf">
                  <div className="flex items-center gap-2">
                    <IconFileText className="h-4 w-4 text-primary" />
                    {t("createSale.receiptPDF")}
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
              {/* Cash */}
              <div
                className="relative flex cursor-pointer flex-col items-center 
                  gap-2 rounded-md border border-input px-2 bg-card py-3 text-center 
                  shadow-xs transition-all has-data-[state=checked]:border-primary/30 
                  dark:has-data-[state=checked]:border-primary/50 has-data-[state=checked]:ring-ring"
              >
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
                  {t("createSale.cashLabel")}
                </label>
              </div>

              {/* Card */}
              <div
                className="relative flex cursor-pointer flex-col items-center 
                  gap-2 rounded-md border border-input px-2 bg-card py-3 text-center 
                  shadow-xs transition-all has-data-[state=checked]:border-primary/30 
                  dark:has-data-[state=checked]:border-primary/50 has-data-[state=checked]:ring-ring"
              >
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
                  {t("createSale.cardLabel")}
                </label>
              </div>
            </RadioGroup>
          </div>

          {/* Monto recibido */}
          {method === "cash" && (
            <div className="space-y-3">
              <Input
                type="number"
                placeholder={t("createSale.amountReceivedPlaceholder")}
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
                  <span className="text-sm text-muted-foreground">
                    {t("createSale.change")}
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
          <Button variant="outline" onClick={onClose} className="flex-1">
            {t("createSale.cancel")}
          </Button>

          <Button
            onClick={handleConfirmSale}
            disabled={loading}
            className="flex-1 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800"
          >
            {loading ? t("createSale.processing") : t("createSale.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
