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
import { createClient } from "@/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { Product } from "./columns";
import { useTranslation } from "react-i18next";

export function EditProductDialog({
  product,
  open,
  onOpenChange,
}: {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation("store-products");
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const schema = z.object({
    name: z.string().min(2, t("edit.errors.name_required")),
    price: z.coerce.number().nonnegative(t("edit.errors.price_positive")),
    sku: z.string().optional(),
    cost_price: z.coerce
      .number()
      .nonnegative(t("edit.errors.positive"))
      .optional(),
    tax: z.coerce.number().nonnegative(t("edit.errors.positive")).optional(),
    barcode: z.string().optional(),
  });

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: product.name,
      price: product.price,
      sku: product.sku ?? "",
      cost_price: product.cost_price ?? 0,
      tax: product.tax ?? 0,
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
        p_cost_price: values.cost_price || null,
        p_tax: values.tax || 0,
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
                      <Input
                        placeholder={t("edit.placeholders.name")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("edit.fields.price")}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder={t("edit.placeholders.price")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sku"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("edit.fields.sku")}{" "}
                      <span className="text-xs text-muted-foreground">
                        {t("edit.fields.optional")}
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("edit.placeholders.sku")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="cost_price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("edit.fields.cost")}{" "}
                      <span className="text-xs text-muted-foreground">
                        {t("edit.fields.optional")}
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder={t("edit.placeholders.cost")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="barcode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("edit.fields.barcode")}{" "}
                      <span className="text-xs text-muted-foreground">
                        {t("edit.fields.optional")}
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("edit.placeholders.barcode")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tax"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("edit.fields.tax")}{" "}
                      <span className="text-xs text-muted-foreground">
                        {t("edit.fields.optional")}
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder={t("edit.placeholders.tax")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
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
