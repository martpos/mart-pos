"use client";

import { ImageCropModal } from "@/components/image-crop-modal";
import { ImageUploader } from "@/components/image-uploader";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useOnboardingTracker } from "@/hooks/use-onboarding-tracker";
import { useProgressStore } from "@/hooks/use-progress-store";
import { useRefreshStore } from "@/hooks/use-refresh";
import { useUserActionLogStore } from "@/hooks/use-user-action-log-store";
import { POS_COUNTRY_CONFIG, POSCountryConfig } from "@/lib/country-config";
import { formatMoneyDisplay } from "@/lib/money";
import { createClient } from "@/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconX } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { NumericFormat } from "react-number-format";
import { toast } from "sonner";
import { z } from "zod";
import { useErrorLogStore } from "@/hooks/use-error-log-store";

type CurrencyFieldProps = {
  label: string;
  value: number | null;
  config: POSCountryConfig;
  onChange: (v: number | null) => void;
};

export function CurrencyField({
  label,
  value,
  config,
  onChange,
}: CurrencyFieldProps) {
  return (
    <FormItem>
      <FormLabel>{label}</FormLabel>
      <FormControl>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
            {config.symbol}
          </span>

          <NumericFormat
            value={value ?? ""}
            thousandSeparator={config.thousandSeparator}
            decimalSeparator={config.decimalSeparator}
            decimalScale={config.decimals}
            allowNegative={false}
            fixedDecimalScale={false}
            customInput={Input}
            className="pl-7"
            placeholder="0"
            onValueChange={(values) => {
              onChange(values.floatValue ?? null);
            }}
          />
        </div>
      </FormControl>
      <FormMessage />
    </FormItem>
  );
}

export default function ProductSheet({
  children,
  storeId,
  storeCountry,
}: {
  children: React.ReactNode;
  storeId: string;
  storeCountry: string;
}) {
  const { t } = useTranslation("store-products");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();
  const [showPrice2, setShowPrice2] = useState(false);
  const [showPrice3, setShowPrice3] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const countryConfig = POS_COUNTRY_CONFIG[storeCountry];
  const triggerRefresh = useRefreshStore((state) => state.triggerRefresh);
  const [isCreate, setIsCreate] = useQueryState("create");
  const { productsCompleted } = useProgressStore();
  const { trackStep } = useOnboardingTracker();
  const { trackUserAction } = useUserActionLogStore();
  const { trackErrorLog } = useErrorLogStore();

  const productSchema = z.object({
    name: z.string().min(2, t("create.messages.name_required")),
    sku: z.string().optional(),
    barcode: z.string().optional(),
    has_expiration: z.boolean().optional(),
    price: z.union([z.number(), z.string()]),
    price_2: z.union([z.number(), z.string()]).optional(),
    price_3: z.union([z.number(), z.string()]).optional(),
    cost_price: z.union([z.number(), z.string()]).optional(),
    tax: z.union([z.number(), z.string()]).optional(),
    image: z.any().optional(),
  });

  type ProductFormValues = z.infer<typeof productSchema>;

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      price: 0,
      price_2: undefined,
      price_3: undefined,
      sku: "",
      barcode: "",
      cost_price: 0,
      tax: 0,
      has_expiration: false,
    },
  });

  useEffect(() => {
    if (productsCompleted === 0) {
      trackStep("add_first_product", "started");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isCreate) {
      setOpen(true);
    }
  }, [isCreate]);

  function parseMoneyInput(value: string): number | "" {
    if (value === "") return "";

    if (value === "." || value === ",") {
      return 0;
    }

    const normalized = value.replace(/\./g, "").replace(",", ".");

    if (normalized.endsWith(".")) {
      const n = Number(normalized.slice(0, -1));
      return Number.isNaN(n) ? "" : n;
    }

    const num = Number(normalized);
    return Number.isNaN(num) ? "" : num;
  }

  const price = form.watch("price");
  const price2Raw = form.watch("price_2");
  const price3Raw = form.watch("price_3");
  const taxRaw = form.watch("tax");

  const toNumberOrNull = (v: unknown) => {
    if (v === "" || v === undefined || v === null) return null;
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? n : null;
  };

  const tax = toNumberOrNull(taxRaw) ?? 0;

  const withTax = (v: unknown) => {
    const base = toNumberOrNull(v);
    if (base === null) return null;

    const taxAmount = base * (tax / 100);

    return base + taxAmount;
  };

  function formatSummary(value: number | null) {
    if (value === null) return "";
    return formatMoneyDisplay(value, storeCountry);
  }

  const price2 = toNumberOrNull(price2Raw);
  const price3 = toNumberOrNull(price3Raw);

  function removePrice2() {
    form.setValue("price_2", "");
    form.setValue("price_3", "");
    setShowPrice3(false);
    setShowPrice2(false);
  }

  function removePrice3() {
    form.setValue("price_3", "");
    setShowPrice3(false);
  }

  async function onSubmit(values: ProductFormValues) {
    try {
      setLoading(true);

      // 1️⃣ Crear producto
      const { data: productId, error } = await supabase.rpc("create_product", {
        p_store_id: storeId,
        p_name: values.name,
        p_sku: values.sku || null,
        p_price: values.price,
        p_secondary_price: price2,
        p_tertiary_price: price3,
        p_cost_price: values.cost_price || null,
        p_tax: values.tax || 0,
        p_barcode: values.barcode || null,
        p_has_expiration: values.has_expiration ?? false,
      });

      if (error || !productId) {
        toast.error(error?.message ?? "Error creando producto");
        trackErrorLog(
          "product_create_error",
          error?.message ?? "Error creando el producto",
          "add_product",
          "high",
          error?.code,
          {
            values,
          }
        );
        return;
      }

      if (imageFile) {
        const ext = imageFile.name.split(".").pop();
        const path = `${storeId}/${productId}/main.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(path, imageFile, {
            upsert: true,
            contentType: imageFile.type,
          });

        if (uploadError) {
          toast.error("Producto creado, pero falló la imagen");
        } else {
          const { data } = supabase.storage
            .from("product-images")
            .getPublicUrl(path);

          const { error: imageError } = await supabase.rpc(
            "set_product_image",
            {
              p_product_id: productId,
              p_image_url: data.publicUrl,
            }
          );

          if (imageError)
            toast.error("Imagen subida, pero no se pudo asociar al producto");
        }
      }

      if (productsCompleted === 0) {
        trackStep("add_first_product", "completed");
      }

      await trackUserAction("add_product", { product_id: productId });

      setImageFile(null);
      setImagePreview(null);
      removePrice2();
      form.reset();

      setOpen(false);

      setIsCreate(null);
      triggerRefresh();

      await new Promise((resolve) => setTimeout(resolve, 100));

      router.refresh();

      toast.success(t("create.messages.success"));
    } catch (err: any) {
      toast.error(`${t("create.messages.unexpected")}: ${err.message}`);

      trackErrorLog(
        "product_create_error",
        err.message,
        "add_product",
        "high",
        err.code ?? "null",
        {
          values,
        }
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <ImageCropModal
        open={cropOpen}
        imageSrc={rawImage}
        size={512}
        onClose={() => {
          setCropOpen(false);
          setRawImage(null);
        }}
        onConfirm={(file) => {
          setImageFile(file);
          setImagePreview(URL.createObjectURL(file));
          setCropOpen(false);
          setRawImage(null);
        }}
      />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>{children}</SheetTrigger>

        <SheetContent
          side="right"
          className="flex flex-col gap-0 p-0 h-[100dvh]"
        >
          <SheetHeader>
            <SheetTitle>{t("create.title")}</SheetTitle>
            <SheetDescription>{t("create.description")}</SheetDescription>
          </SheetHeader>
          <div className="grid flex-1 overflow-y-auto auto-rows-min gap-6 px-4 pb-4">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-6 space-y-8"
              >
                <section className="space-y-4">
                  <h4 className="text-sm font-medium text-muted-foreground">
                    {t("create.sections.basic")}
                  </h4>

                  <FormItem>
                    <FormControl>
                      <div className="flex items-center gap-4">
                        <ImageUploader
                          previewUrl={imagePreview}
                          maxSizeMB={2}
                          onRemove={() => {
                            setImageFile(null);
                            setImagePreview(null);
                          }}
                          onFileSelect={(file) => {
                            if (!file) return;
                            const url = URL.createObjectURL(file);
                            setRawImage(url);
                            setCropOpen(true);
                          }}
                        />
                      </div>
                    </FormControl>
                  </FormItem>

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

                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="sku"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("create.fields.sku")}</FormLabel>
                          <FormControl>
                            <Input
                              placeholder={t("create.placeholders.sku")}
                              {...field}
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
                          <FormLabel>{t("create.fields.barcode")}</FormLabel>
                          <FormControl>
                            <Input
                              placeholder={t("create.placeholders.barcode")}
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </section>

                {/* ───────────────────────
               Precios
            ─────────────────────── */}
                <section className="space-y-4">
                  <h4 className="text-sm font-medium text-muted-foreground">
                    {t("create.sections.pricing")}
                  </h4>

                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <CurrencyField
                        label={t("create.fields.price")}
                        value={
                          typeof field.value === "number" ? field.value : null
                        }
                        config={countryConfig}
                        onChange={field.onChange}
                      />
                    )}
                  />

                  {/* Activar segundo precio */}
                  {!showPrice2 && (
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => setShowPrice2(true)}
                    >
                      + {t("create.fields.add_second_price")}
                    </Button>
                  )}

                  {showPrice2 && (
                    <div className="space-y-3 rounded-md border p-4 relative">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-2 h-7 w-7"
                        onClick={removePrice2}
                      >
                        <IconX className="h-4 w-4 text-muted-foreground" />
                      </Button>

                      <FormField
                        control={form.control}
                        name="price_2"
                        render={({ field }) => (
                          <CurrencyField
                            label={t("create.fields.price2")}
                            value={
                              typeof field.value === "number"
                                ? field.value
                                : null
                            }
                            config={countryConfig}
                            onChange={field.onChange}
                          />
                        )}
                      />

                      {!showPrice3 && (
                        <Button
                          type="button"
                          variant="ghost"
                          className="w-full"
                          onClick={() => setShowPrice3(true)}
                        >
                          + {t("create.fields.add_third_price")}
                        </Button>
                      )}
                    </div>
                  )}

                  {showPrice3 && (
                    <div className="rounded-md border p-4 relative">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-2 h-7 w-7"
                        onClick={removePrice3}
                      >
                        <IconX className="h-4 w-4 text-muted-foreground" />
                      </Button>

                      <FormField
                        control={form.control}
                        name="price_3"
                        render={({ field }) => (
                          <CurrencyField
                            label={t("create.fields.price3")}
                            value={
                              typeof field.value === "number"
                                ? field.value
                                : null
                            }
                            config={countryConfig}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </div>
                  )}

                  {/* Cost & Tax */}
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="cost_price"
                      render={({ field }) => (
                        <CurrencyField
                          label={t("create.fields.cost")}
                          value={
                            typeof field.value === "number" ? field.value : null
                          }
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
                          <FormLabel>{t("create.fields.tax")}</FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              inputMode="decimal"
                              placeholder="0"
                              value={field.value}
                              onChange={(e) =>
                                field.onChange(parseMoneyInput(e.target.value))
                              }
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </section>

                <section className="space-y-3 rounded-md border bg-muted/30 p-4">
                  <h5 className="text-sm font-medium">
                    {t("create.sections.price_summary")}
                  </h5>

                  <div className="space-y-2 text-sm">
                    {/* Precio principal */}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {t("create.fields.price")}
                      </span>
                      <span className="font-medium">
                        {formatSummary(Number(price))} →{" "}
                        {formatSummary(withTax(price))}
                      </span>
                    </div>

                    {/* Precio secundario */}
                    {price2 !== null && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          {t("create.fields.price_2")}
                        </span>
                        <span className="font-medium">
                          {formatSummary(price2)} →{" "}
                          {formatSummary(withTax(price2))}
                        </span>
                      </div>
                    )}

                    {/* Precio terciario */}
                    {price3 !== null && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          {t("create.fields.price_3")}
                        </span>
                        <span className="font-medium">
                          {formatSummary(price3)} →{" "}
                          {formatSummary(withTax(price3))}
                        </span>
                      </div>
                    )}
                  </div>

                  {tax > 0 && (
                    <p className="text-xs text-muted-foreground">
                      {t("create.descriptions.price_summary", { tax })}
                    </p>
                  )}
                </section>

                {/* ───────────────────────
               Configuración
            ─────────────────────── */}
                <section className="space-y-3">
                  <h4 className="text-sm font-medium text-muted-foreground">
                    {t("create.sections.settings")}
                  </h4>

                  <FormField
                    control={form.control}
                    name="has_expiration"
                    render={({ field }) => (
                      <FormItem className="flex items-start gap-3 rounded-md border p-4">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1">
                          <FormLabel>
                            {t("create.fields.has_expiration")}
                          </FormLabel>
                          <p className="text-sm text-muted-foreground">
                            {t("create.descriptions.has_expiration")}
                          </p>
                        </div>
                      </FormItem>
                    )}
                  />
                </section>

                <Button type="submit" disabled={loading} className="w-full">
                  {loading
                    ? t("create.button.loading")
                    : t("create.button.save")}
                </Button>
              </form>
            </Form>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
