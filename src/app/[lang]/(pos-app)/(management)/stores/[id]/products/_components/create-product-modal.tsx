"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { toast } from "sonner";
import { z } from "zod";
import { useTranslation } from "react-i18next";

export default function ProductDialog({
  children,
  storeId,
}: {
  children: React.ReactNode;
  storeId: string;
}) {
  const { t } = useTranslation("store-products");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  // ✅ Schema traducido dinámicamente
  const productSchema = z.object({
    name: z.string().min(2, t("create.messages.name_required")),
    price: z.coerce.number().nonnegative(t("create.messages.price_positive")),
    sku: z.string().optional(),
    cost_price: z.coerce
      .number()
      .nonnegative(t("create.messages.cost_positive"))
      .optional(),
    tax: z.coerce
      .number()
      .nonnegative(t("create.messages.tax_positive"))
      .optional(),
  });

  type ProductFormValues = z.infer<typeof productSchema>;

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      price: 0,
      sku: "",
      cost_price: 0,
      tax: 0,
    },
  });

  async function onSubmit(values: ProductFormValues) {
    try {
      setLoading(true);

      const { error } = await supabase.rpc("create_product", {
        p_store_id: storeId,
        p_name: values.name,
        p_sku: values.sku || null,
        p_price: values.price,
        p_cost_price: values.cost_price || null,
        p_tax: values.tax || 0,
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success(t("create.messages.success"));
      setOpen(false);
      form.reset();
      router.refresh();
    } catch (err: any) {
      toast.error(`${t("create.messages.unexpected")}: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("create.title")}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            {t("create.description")}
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
                    <FormLabel>{t("create.fields.name")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("create.placeholders.name")}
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
                      {t("create.fields.sku")}{" "}
                      <span className="text-xs text-muted-foreground">
                        {t("create.optional")}
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("create.placeholders.sku")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* 🧱 Segunda fila */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("create.fields.price")}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder={t("create.placeholders.price")}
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
                      {t("create.fields.cost")}{" "}
                      <span className="text-xs text-muted-foreground">
                        {t("create.optional")}
                      </span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder={t("create.placeholders.cost")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* 🧱 Campo de impuesto */}
            <FormField
              control={form.control}
              name="tax"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("create.fields.tax")}{" "}
                    <span className="text-xs text-muted-foreground">
                      {t("create.optional")}
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder={t("create.placeholders.tax")}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? t("create.button.loading") : t("create.button.save")}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
