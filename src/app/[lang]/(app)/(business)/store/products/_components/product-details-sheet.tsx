"use client";

import { ImageCropModal } from "@/components/image-crop-modal";
import { ImageUploader } from "@/components/image-uploader";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { formatMoneyDisplay } from "@/lib/finance/money";
import { CurrencyField } from "@/components/pos/currency-field";
import { Product } from "@/hooks/pos/use-products";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconX } from "@tabler/icons-react";
import { Barcode, Package2, Percent, Tag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useUpdateProduct } from "@/hooks/pos/use-update-product";
import { toast } from "sonner";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { Input } from "@/components/ui/input";
import { useTranslation } from "react-i18next";

function normalizeSkuInput(value: string) {
  return String(value || "")
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, "")
    .replace(/-+/g, "-")
    .slice(0, 24);
}

function toSkuFromName(name: string) {
  const normalized = String(name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9\s]+/g, " ")
    .trim();

  if (!normalized) return "";

  const parts = normalized.split(/\s+/).filter(Boolean);
  const unitSet = new Set(["ML", "L", "G", "KG", "MG", "OZ", "LB", "UND", "U"]);

  let quantityToken =
    parts.find((part) => /^\d+(ML|L|G|KG|MG|OZ|LB|UND|U)$/.test(part)) ?? "";

  if (!quantityToken) {
    for (let i = 0; i < parts.length - 1; i++) {
      if (/^\d+$/.test(parts[i]) && unitSet.has(parts[i + 1])) {
        quantityToken = `${parts[i]}${parts[i + 1]}`;
        break;
      }
    }
  }

  const words = parts.filter((part, index) => {
    if (/^\d+(ML|L|G|KG|MG|OZ|LB|UND|U)$/.test(part)) return false;
    if (/^\d+$/.test(part) && unitSet.has(parts[index + 1] || "")) return false;
    if (unitSet.has(part) && /^\d+$/.test(parts[index - 1] || "")) return false;
    if (/^\d+$/.test(part)) return false;
    return true;
  });

  let prefix = "";
  if (words.length >= 2) {
    prefix = words
      .slice(0, 3)
      .map((word) => word[0])
      .join("");
  } else if (words.length === 1) {
    prefix = words[0].slice(0, 2);
  } else {
    prefix = parts[0].slice(0, 2);
  }

  const rawSku = quantityToken ? `${prefix}-${quantityToken}` : prefix;
  return normalizeSkuInput(rawSku);
}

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
  const { t } = useTranslation("app-store-products");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showPrice2, setShowPrice2] = useState(false);
  const [showPrice3, setShowPrice3] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const skuManualOverrideRef = useRef(false);
  const countryConfig = POS_COUNTRY_CONFIG[storeCountry];
  const { updateProduct, isUpdating } = useUpdateProduct();
  const { currentEmployee } = usePOSSession();
  const productPermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).products;
  const [loading, setLoading] = useState(false);
  const [imageWasRemoved, setImageWasRemoved] = useState(false);

  const productSchema = z.object({
    name: z.string().min(2, t("form.errors.nameRequired")),
    sku: z.string().optional(),
    barcode: z.string().optional(),
    has_expiration: z.boolean().optional(),
    price: z.union([z.number(), z.string()]),
    price_2: z.union([z.number(), z.string()]).nullable(),
    price_3: z.union([z.number(), z.string()]).nullable(),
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
      price_2: null,
      price_3: null,
      sku: "",
      barcode: "",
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
    form.setValue("price_2", null);
    form.setValue("price_3", null);
    setShowPrice3(false);
    setShowPrice2(false);
  }

  function removePrice3() {
    form.setValue("price_3", null);
    setShowPrice3(false);
  }

  async function onSubmit(values: ProductFormValues) {
    if (!product) return;
    if (!productPermissions.update) {
      toast.error(t("form.errors.noUpdatePermission"));
      return;
    }

    setLoading(true);

    onClose();

    const normalizedSku = normalizeSkuInput(String(values.sku || ""));
    const fallbackSku = toSkuFromName(values.name);
    const finalSku =
      normalizedSku || fallbackSku || `SKU-${Date.now().toString().slice(-6)}`;

    const result = await updateProduct(
      product.id,
      {
        ...values,
        sku: finalSku,
      },
      imageFile,
      imageWasRemoved,
    );

    if (result.success) {
      toast.success(t("form.messages.updated"));
    } else {
      console.log(result.error);
      toast.error(`${t("form.messages.errorPrefix")}: ${result.error}`);
    }

    form.reset();
    skuManualOverrideRef.current = false;
    setLoading(false);
  }

  useEffect(() => {
    if (product && isOpen) {
      const initialImageUrl = product.image_url || null;

      form.reset({
        image: initialImageUrl,
      });

      setImagePreview(initialImageUrl);
    }
  }, [product, isOpen, form]);

  useEffect(() => {
    console.log(product);
    if (product && isOpen) {
      const incomingSku = normalizeSkuInput(product.sku || "");
      const suggestedSku = toSkuFromName(product.name || "");
      skuManualOverrideRef.current =
        incomingSku !== "" && incomingSku !== suggestedSku;

      form.reset({
        name: product.name,
        sku: product.sku || "",
        barcode: product.barcode || "",
        price: product.price,
        price_2: product.secondary_price,
        price_3: product.tertiary_price,
        cost_price: product.cost_price ?? 0,
        tax: product.tax,
        has_expiration: product.has_expiration,
        image: product.image_url,
      });
    }

    if (product?.secondary_price) {
      setShowPrice2(true);
    }
    if (product?.tertiary_price) {
      setShowPrice3(true);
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
          className="flex flex-col gap-0 p-0 h-dvh max-w-125!"
        >
          <SheetHeader>
            <SheetTitle>{t("form.update.title")}</SheetTitle>
            <SheetDescription>
              {t("form.update.productLabel")}:{" "}
              {product?.name || t("form.update.noName")}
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
                    {t("form.sections.basicData")}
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
                            setImageWasRemoved(true);
                          }}
                          onFileSelect={(file) => {
                            if (!file) return;
                            const url = URL.createObjectURL(file);
                            setRawImage(url);
                            setCropOpen(true);
                            setImageWasRemoved(false);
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
                        <FormLabel>{t("form.fields.name")}</FormLabel>
                        <FormControl>
                          <InputGroup>
                            <InputGroupAddon>
                              <Package2 className="size-4" />
                            </InputGroupAddon>
                            <InputGroupInput
                              placeholder={t("form.fields.name")}
                              value={field.value}
                              onChange={(event) => {
                                const nextName = event.target.value;
                                field.onChange(nextName);

                                if (!skuManualOverrideRef.current) {
                                  form.setValue("sku", toSkuFromName(nextName), {
                                    shouldDirty: true,
                                    shouldTouch: true,
                                  });
                                }
                              }}
                              onBlur={field.onBlur}
                              name={field.name}
                              ref={field.ref}
                            />
                          </InputGroup>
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
                          <FormLabel>{t("form.fields.sku")}</FormLabel>
                          <FormControl>
                            <InputGroup>
                              <InputGroupAddon>
                                <Tag className="size-4" />
                              </InputGroupAddon>
                              <InputGroupInput
                                placeholder={t("form.fields.sku")}
                                value={field.value ?? ""}
                                onChange={(event) => {
                                  const nextSku = normalizeSkuInput(
                                    event.target.value,
                                  );
                                  skuManualOverrideRef.current =
                                    nextSku.trim().length > 0;
                                  field.onChange(nextSku);
                                }}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                              />
                            </InputGroup>
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="barcode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("form.fields.barcode")}</FormLabel>
                          <FormControl>
                            <InputGroup>
                              <InputGroupAddon>
                                <Barcode className="size-4" />
                              </InputGroupAddon>
                              <InputGroupInput
                                placeholder={t("form.fields.barcode")}
                                value={field.value ?? ""}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                              />
                            </InputGroup>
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
                    {t("form.sections.prices")}
                  </h4>

                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <CurrencyField
                        label={t("form.fields.price")}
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
                      onClick={() => {
                        setShowPrice2(true);
                        form.setValue("price_2", 0);
                      }}
                    >
                      + {t("form.actions.addSecondPrice")}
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
                            label={t("form.fields.price2")}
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
                          onClick={() => {
                            setShowPrice3(true);
                            form.setValue("price_3", 0);
                          }}
                        >
                          + {t("form.actions.addThirdPrice")}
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
                            label={t("form.fields.price3")}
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
                    {productPermissions.viewCost && (
                      <FormField
                        control={form.control}
                        name="cost_price"
                        render={({ field }) => (
                          <CurrencyField
                            label={t("form.fields.cost")}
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
                    )}

                    <FormField
                      control={form.control}
                      name="tax"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("form.fields.tax")}</FormLabel>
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
                    {t("form.summary.title")}
                  </h5>

                  <div className="space-y-2 text-sm">
                    {/* Precio principal */}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {t("form.fields.price")}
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
                          {t("form.fields.price2")}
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
                          {t("form.fields.price3")}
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
                      {t("form.summary.includesTax")}
                    </p>
                  )}
                </section>

                <div className="flex w-full justify-between gap-5">
                  <Button
                    onClick={onClose}
                    type="button"
                    variant="secondary"
                    disabled={loading}
                  >
                    {t("actions.close")}
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {t("actions.saveChanges")}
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
