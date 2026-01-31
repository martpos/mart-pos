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
import { POS_COUNTRY_CONFIG } from "@/lib/country-config";
import { formatMoneyDisplay } from "@/lib/money";
import { CurrencyField } from "@/pos/components/currency-field";
import { useCreateProduct } from "@/pos/hooks/use-create-product";
import { Product } from "@/pos/hooks/use-products";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconX } from "@tabler/icons-react";
import { useQueryState } from "nuqs";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";

export function ProductDetailsSheet({
  children,
  storeCountry,
  isOpen,
  onClose,
  product,
}: {
  children: React.ReactNode;
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  storeCountry: string;
}) {
  const { t } = useTranslation("store-products");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPrice2, setShowPrice2] = useState(false);
  const [showPrice3, setShowPrice3] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const countryConfig = POS_COUNTRY_CONFIG[storeCountry];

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
      sku: undefined,
      barcode: undefined,
      cost_price: 0,
      tax: 0,
      has_expiration: false,
    },
  });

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
    setLoading(true);
    console.log(values);
    setLoading(false);
  }

  useEffect(() => {
    if (product && isOpen) {
      const initialImageUrl = product.image_url || null; // Asegúrate de que este sea el nombre correcto en tu objeto product

      form.reset({
        // ... tus otros campos
        image: initialImageUrl,
      });

      // ¡ESTO ES LO QUE FALTA!
      setImagePreview(initialImageUrl);
    }
  }, [product, isOpen, form]);

  useEffect(() => {
    if (product && isOpen) {
      form.reset({
        name: product.name,
        sku: product.sku || undefined,
        barcode: product.barcode || undefined,
        price: product.price,
        price_2: product.secondary_price || undefined,
        price_3: product.tertiary_price || undefined,
        cost_price: product.cost_price || undefined,
        tax: product.tax,
        has_expiration: product.has_expiration,
        image: product.image_url,
      });
    }
  }, [product, isOpen, form]);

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
          const url = URL.createObjectURL(file);
          setImagePreview(url);
          form.setValue("image", file);
          setCropOpen(false);
          setRawImage(null);
        }}
      />
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetTrigger asChild>{children}</SheetTrigger>

        <SheetContent
          side="right"
          className="flex flex-col gap-0 p-0 h-[100dvh] max-w-[500px]!"
        >
          <SheetHeader>
            <SheetTitle>Actualizar Producto</SheetTitle>
            <SheetDescription>
              Producto: {product?.name || "Sin nombre"}
            </SheetDescription>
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

                <div className="flex w-full justify-between gap-5">
                  <Button type="button" variant="secondary" disabled={loading}>
                    Cerrar
                  </Button>
                  <Button type="submit" disabled={loading}>
                    Guardar Cambios
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
