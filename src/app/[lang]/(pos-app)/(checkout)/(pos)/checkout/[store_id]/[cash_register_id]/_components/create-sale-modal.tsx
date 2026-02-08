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
import { useRefreshStore } from "@/hooks/use-refresh";
import i18nConfig from "@/i18n-config";
import { POS_COUNTRY_CONFIG } from "@/lib/country-config";
import { getError } from "@/lib/errors";
import { formatMoneyDisplay } from "@/lib/money";
import { createClient } from "@/lib/supabase/client";
import {
  IconCash,
  IconCreditCard,
  IconFileText,
  IconPrinter,
} from "@tabler/icons-react";
import { useCurrentLocale } from "next-i18n-router/client";
import { useQueryState } from "nuqs";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useCartStore } from "@/pos/hooks/use-cart-checkout";
import { generateInvoicePDF } from "../../../../../libs/generate-invoice-pdf";
import { printThermalTicket } from "../../../../../libs/print-ticket";
import { useOnboardingTracker } from "@/hooks/use-onboarding-tracker";
import { useProgressStore } from "@/hooks/use-progress-store";
import { useUserActionLogStore } from "@/hooks/use-user-action-log-store";

export function CreateSaleModal({
  open,
  onClose,
  storeId,
  cashRegisterId,
  sessionId,
  storeCountry,
}: {
  open: boolean;
  onClose: () => void;
  storeId: string;
  cashRegisterId: string;
  sessionId: string;
  storeCountry: string;
}) {
  const { t } = useTranslation("checkout");
  const supabase = createClient();
  const { getItems, total, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState<"cash" | "card">("cash");
  const [received, setReceived] = useState<number | "">("");
  const [receiptType, setReceiptType] = useState<"ticket" | "pdf">("ticket");
  const [, setSearchValue] = useQueryState("search");
  const lang = useCurrentLocale(i18nConfig);
  const triggerRefresh = useRefreshStore((state) => state.triggerRefresh);
  const { salesCompleted } = useProgressStore();
  const { trackStep } = useOnboardingTracker();
  const { trackUserAction } = useUserActionLogStore();

  const totalToPay = total(cashRegisterId);

  const change =
    method === "cash" && received !== "" && !isNaN(Number(received))
      ? Number(received) - totalToPay
      : 0;

  const generateInvoiceId = () => {
    const rand = Math.floor(Math.random() * 100);
    return Math.floor(Date.now() * 100 + rand);
  };

  const handleConfirmSale = async () => {
    try {
      if (
        method === "cash" &&
        (received === "" || Number(received) < totalToPay)
      ) {
        toast.error(t("createSale.errors.insufficientAmount"));
        return;
      }

      const invoiceId = generateInvoiceId();
      const moneyReceived =
        method === "cash" && received !== "" ? Number(received) : totalToPay;
      const saleDate = new Date().toISOString();

      setLoading(true);

      const cartItems = getItems(cashRegisterId).map((item) => ({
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
        p_invoice_id: invoiceId,
        p_money_received: moneyReceived,
        p_sale_date: saleDate,
      });

      if (error) {
        const err = getError(error.message);
        toast.error(err.title, { description: err.detail });
        setLoading(false);
        return;
      }

      toast.success(t("createSale.success.saleCreated"));
      if (salesCompleted === 0) {
        trackStep("first_sale", "completed");
      }
      await trackUserAction("add_stock", { sale_id: data });

      triggerRefresh();

      if (receiptType === "ticket") {
        printThermalTicket(data, lang || "en");
      } else {
        generateInvoicePDF(
          data,
          POS_COUNTRY_CONFIG[storeCountry].currency,
          lang
        );
      }

      clearCart(cashRegisterId);
      setSearchValue("");
      onClose();
    } catch (err: any) {
      const e = getError(err.message);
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
              {formatMoneyDisplay(totalToPay, storeCountry)}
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
          <RadioGroup
            className="grid grid-cols-2 gap-3"
            value={method}
            onValueChange={(val) => setMethod(val as "cash" | "card")}
          >
            {/* Cash */}
            <label className="flex flex-col items-center gap-2 rounded-md border p-3 cursor-pointer">
              <RadioGroupItem value="cash" className="sr-only" />
              <IconCash size={22} />
              <span className="text-xs">{t("createSale.cashLabel")}</span>
            </label>

            {/* Card */}
            <label className="flex flex-col items-center gap-2 rounded-md border p-3 cursor-pointer">
              <RadioGroupItem value="card" className="sr-only" />
              <IconCreditCard size={22} />
              <span className="text-xs">{t("createSale.cardLabel")}</span>
            </label>
          </RadioGroup>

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
                <div className="flex justify-between items-center py-2 px-3 bg-muted/20 rounded-md border">
                  <span className="text-sm text-muted-foreground">
                    {t("createSale.change")}
                  </span>
                  <strong
                    className={change < 0 ? "text-red-600" : "text-green-600"}
                  >
                    {formatMoneyDisplay(change, storeCountry)}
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
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            {loading ? t("createSale.processing") : t("createSale.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
