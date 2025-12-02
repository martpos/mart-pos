"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";

const schema = z.object({
  name: z.string().min(2),
  legal_name: z.string().optional(),
  tax_id: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  currency_code: z.string().length(3),
  default_tax: z.coerce.number().min(0),
});

type StoreForm = z.infer<typeof schema>;

export default function StoreSettingsCard({ store }: { store: any }) {
  const { t } = useTranslation("store-settings", {
    keyPrefix: "store-settings-card",
  });
  const { refresh } = useRouter();

  const supabase = createClient();

  const form = useForm<StoreForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: store.name || "",
      legal_name: store.legal_name || "",
      tax_id: store.tax_id || "",
      address: store.address || "",
      phone: store.phone || "",
      city: store.city || "",
      country: store.country || "",
      currency_code: store.currency_code || "USD",
      default_tax: store.default_tax || 0,
    },
  });

  const onSubmit = async (values: StoreForm) => {
    const { error } = await supabase.rpc("edit_store", {
      p_store_id: store.id,
      p_name: values.name,
      p_address: values.address,
      p_phone: values.phone,
      p_logo_url: store.logo_url,
      p_legal_name: values.legal_name,
      p_default_tax: values.default_tax,
      p_currency_code: values.currency_code,
    });

    if (error) {
      if (error.message.includes("Access denied")) {
        toast.error(t("toast_no_permission"));
      } else {
        toast.error(`${t("toast_error")} ${error.message}`);
      }
    } else {
      refresh();
      toast.success(t("toast_success"));
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <p className="text-sm text-muted-foreground mt-1">{t("description")}</p>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {/* Nombre comercial */}
            <FormField
              name="name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("fields.name")}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t("fields.name_ph")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Razón social */}
            <FormField
              name="legal_name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("fields.legal_name")}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t("fields.legal_name_ph")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Tax ID */}
            <FormField
              name="tax_id"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("fields.tax_id")}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t("fields.tax_id_ph")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Dirección */}
            <FormField
              name="address"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("fields.address")}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t("fields.address_ph")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Tel */}
            <FormField
              name="phone"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("fields.phone")}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t("fields.phone_ph")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Ciudad */}
            <FormField
              name="city"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("fields.city")}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t("fields.city_ph")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* País */}
            <FormField
              name="country"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("fields.country")}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t("fields.country_ph")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Moneda */}
            <FormField
              name="currency_code"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("fields.currency")}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder={t("fields.currency_ph")} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Impuesto */}
            <FormField
              name="default_tax"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("fields.default_tax")}</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      {...field}
                      placeholder={t("fields.default_tax_ph")}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="col-span-full flex pt-4">
              <Button type="submit">{t("submit")}</Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
