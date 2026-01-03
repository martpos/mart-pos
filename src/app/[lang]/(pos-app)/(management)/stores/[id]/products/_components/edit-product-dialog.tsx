"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { POS_COUNTRY_CONFIG } from "@/lib/country-config";
import { createClient } from "@/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { Product } from "./columns";
import { useTranslation } from "react-i18next";
import { CurrencyField } from "./create-product-modal";

/* ─────────────────────────────
   Dialog
───────────────────────────── */
export function EditProductDialog({
  product,
  open,
  onOpenChange,
  storeCountry,
}: {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storeCountry: string;
}) {
  const { t } = useTranslation("store-products");
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const countryConfig = POS_COUNTRY_CONFIG[storeCountry];

  const schema = z.object({
    name: z.string().min(2, t("edit.errors.name_required")),
    price: z.number(),
    secondary_price: z.number().nullable().optional(),
    tertiary_price: z.number().nullable().optional(),
    sku: z.string().optional(),
    cost_price: z.number().nullable().optional(),
    tax: z.number().nullable().optional(),
    barcode: z.string().optional(),
  });

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: product.name,
      price: product.price,
      secondary_price: product.secondary_price ?? null,
      tertiary_price: product.tertiary_price ?? null,
      sku: product.sku ?? "",
      cost_price: product.cost_price ?? null,
      tax: product.tax ?? null,
      barcode: product.barcode ?? "",
    },
  });

  async function onSubmit(values: z.infer<typeof schema>) {
    try {
      setLoading(true);

      const { error } = await supabase.rpc("edit_product", {
        p_product_id: product.id,
        p_name: values.name,
        p_sku: values.sku || null,
        p_price: values.price,
        p_secondary_price: values.secondary_price,
        p_tertiary_price: values.tertiary_price,
        p_cost_price: values.cost_price,
        p_tax: values.tax ?? 0,
        p_barcode: values.barcode || null,
      });

      if (error) {
        alert(`Error: ${error.message}`);
        return;
      }

      router.refresh();
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("edit.title")}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            {t("edit.description")}
          </p>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("edit.fields.name")}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <CurrencyField
                    label={t("edit.fields.price")}
                    value={field.value}
                    config={countryConfig}
                    onChange={field.onChange}
                  />
                )}
              />

              <FormField
                control={form.control}
                name="secondary_price"
                render={({ field }) => (
                  <CurrencyField
                    label="Secondary price"
                    value={typeof field.value === "number" ? field.value : null}
                    config={countryConfig}
                    onChange={field.onChange}
                  />
                )}
              />

              <FormField
                control={form.control}
                name="tertiary_price"
                render={({ field }) => (
                  <CurrencyField
                    label="Tertiary price"
                    value={typeof field.value === "number" ? field.value : null}
                    config={countryConfig}
                    onChange={field.onChange}
                  />
                )}
              />

              <FormField
                control={form.control}
                name="sku"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("edit.fields.sku")}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="cost_price"
                render={({ field }) => (
                  <CurrencyField
                    label={t("edit.fields.cost")}
                    value={typeof field.value === "number" ? field.value : null}
                    config={countryConfig}
                    onChange={field.onChange}
                  />
                )}
              />

              <FormField
                control={form.control}
                name="tax"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("edit.fields.tax")}</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        inputMode="decimal"
                        value={field.value ?? ""}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === ""
                              ? null
                              : Number(e.target.value)
                          )
                        }
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="barcode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("edit.fields.barcode")}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? t("edit.actions.saving") : t("edit.actions.save")}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
