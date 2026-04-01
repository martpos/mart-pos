"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Product } from "@/hooks/pos/use-products";
import { useRemoveStock } from "@/hooks/pos/use-remove-stock";
import { useStore } from "@/hooks/pos/use-stores";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { NumericFormat } from "react-number-format";
import { useTranslation } from "react-i18next";

const formSchema = z.object({
  qty: z.coerce.number().positive("La cantidad debe ser mayor a 0"),
  reason: z.string().min(3, "Debe indicar un motivo (ej. Merma, Ajuste)"),
  batchId: z.string().optional(),
});
const MAX_QTY_DIGITS = 9;
const MAX_QTY_VALUE = 999_999_999;

interface RemoveStockSheetProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function RemoveStockSheet({
  product,
  isOpen,
  onClose,
}: RemoveStockSheetProps) {
  const { t } = useTranslation("app-store-products");
  const { removeStock, fetchBatches, isPending } = useRemoveStock();
  const activeStoreCountry = useStore((state) => state.activeStore?.country);
  const currencyConfig =
    POS_COUNTRY_CONFIG[activeStoreCountry ?? "CO"] ?? POS_COUNTRY_CONFIG.CO;
  const maxRemovableQty = Math.min(
    MAX_QTY_VALUE,
    Math.max(0, Math.floor(Number(product?.on_hand ?? 0))),
  );
  const [batches, setBatches] = useState<any[]>([]);
  const [loadingBatches, setLoadingBatches] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { qty: undefined, reason: "", batchId: "" },
  });

  useEffect(() => {
    if (product && isOpen) {
      form.reset({ qty: undefined, reason: "", batchId: "" });
      if (product.has_expiration) {
        setLoadingBatches(true);
        fetchBatches(product.store_id, product.id).then((data) => {
          setBatches(data);
          setLoadingBatches(false);
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product, isOpen]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!product) return;

    if (product.has_expiration && !values.batchId) {
      form.setError("batchId", { message: t("stockOut.errors.selectBatch") });
      return;
    }

    const result = await removeStock({
      productId: product.id,
      storeId: product.store_id,
      qty: values.qty,
      reason: values.reason,
      batchId: values.batchId,
    });

    if (result.success) onClose();
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            {t("stockOut.title")}
          </SheetTitle>
          <SheetDescription>
            {t("stockOut.description")} <b>{product?.name}</b>
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5 mt-6 px-4"
          >
            {product?.has_expiration && (
              <FormField
                control={form.control}
                name="batchId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("stockOut.fields.selectBatch")}</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full h-12 cursor-pointer transition-all hover:bg-muted/50">
                          <SelectValue
                            placeholder={t(
                              "stockOut.fields.selectBatchPlaceholder",
                            )}
                          >
                            {field.value ? (
                              (() => {
                                const selected = batches.find(
                                  (b) => b.batch_id === field.value,
                                );
                                if (!selected)
                                  return t(
                                    "stockOut.fields.selectBatchPlaceholder",
                                  );
                                return (
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium text-sm">
                                      {t("stockOut.labels.expires")}{" "}
                                      {format(
                                        new Date(selected.expiration_date),
                                        "dd 'de' MMMM, yyyy",
                                        { locale: es },
                                      )}
                                    </span>
                                    <span className="text-muted-foreground text-xs">
                                      •
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {t("stockOut.labels.units", {
                                        count:
                                          selected.quantity.toLocaleString(),
                                      })}
                                    </span>
                                  </div>
                                );
                              })()
                            ) : (
                              <span className="text-muted-foreground">
                                {loadingBatches
                                  ? t("stockOut.labels.loadingBatches")
                                  : t("stockOut.fields.selectBatch")}
                              </span>
                            )}
                          </SelectValue>
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {batches.map((b) => (
                          <SelectItem
                            key={b.batch_id}
                            value={b.batch_id}
                            className="py-3 cursor-pointer"
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className={cn(
                                  "mt-1 size-2 shrink-0 rounded-full",
                                  new Date(b.expiration_date) < new Date()
                                    ? "bg-destructive animate-pulse"
                                    : "bg-blue-500",
                                )}
                              />

                              <div className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-semibold leading-none">
                                    {format(
                                      new Date(b.expiration_date),
                                      "dd 'de' MMMM, yyyy",
                                      { locale: es },
                                    )}
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className="text-[10px] h-4.5 border-muted-foreground/20"
                                  >
                                    {t("stockOut.labels.available", {
                                      count: b.quantity.toLocaleString(),
                                    })}
                                  </Badge>
                                </div>

                                <div className="flex items-center gap-1.5 text-[11px]">
                                  <span
                                    className={cn(
                                      new Date(b.expiration_date) < new Date()
                                        ? "text-destructive"
                                        : "text-muted-foreground",
                                    )}
                                  >
                                    {new Date(b.expiration_date) < new Date()
                                      ? t("stockOut.labels.expiredBatch")
                                      : `${t("stockOut.labels.expiresIn")} ${formatDistanceToNow(new Date(b.expiration_date), { addSuffix: true, locale: es })}`}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="grid w-full gap-4">
              <FormField
                control={form.control}
                name="qty"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="flex justify-between w-full">
                      <span className="flex-nowrap text-nowrap! inline-flex items-center gap-1">
                        {t("stockOut.fields.quantityToRemove")}
                        <span className="text-destructive">*</span>
                      </span>
                      <Badge variant="outline">
                        {t("stockOut.labels.current")}:{" "}
                        {product?.on_hand.toLocaleString()}
                      </Badge>
                    </FormLabel>
                    <FormControl className="w-full">
                      <NumericFormat
                        value={field.value ?? ""}
                        thousandSeparator={currencyConfig.thousandSeparator}
                        decimalSeparator={currencyConfig.decimalSeparator}
                        decimalScale={0}
                        allowNegative={false}
                        fixedDecimalScale={false}
                        customInput={Input}
                        className="w-full!"
                        placeholder="0"
                        required
                        isAllowed={(values) => {
                          const raw = values.value ?? "";
                          if (raw.length > MAX_QTY_DIGITS) return false;
                          if (values.floatValue === undefined) return true;
                          return values.floatValue <= maxRemovableQty;
                        }}
                        onValueChange={(values) => {
                          field.onChange(values.floatValue ?? "");
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("stockOut.fields.reason")}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("stockOut.fields.reasonPlaceholder")}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <SheetFooter className="pt-4 px-0! flex-row gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={onClose}
                className="flex-1 cursor-pointer"
              >
                {t("actions.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="flex-1 cursor-pointer"
              >
                {isPending
                  ? t("actions.processing")
                  : t("stockOut.actions.confirm")}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
