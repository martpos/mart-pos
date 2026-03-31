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
import { useOnboardingTracker } from "@/hooks/use-onboarding-tracker";
import { useProgressStore } from "@/hooks/use-progress-store";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { formatMoneyDisplay } from "@/lib/finance/money";
import { CurrencyField } from "@/components/pos/currency-field";
import { useCreateProduct } from "@/hooks/pos/use-create-product";
import { usePOSSession } from "@/hooks/pos/use-pos-session";
import { getRolePermissionPolicy } from "@/lib/pos/pos-role-access";
import { usePlanLimit } from "@/hooks/use-plan-limits";
import { useBillingUsageStore } from "@/hooks/use-billing-usage-store";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconX } from "@tabler/icons-react";
import { Barcode, Package2, Percent, Tag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";
import { useStore } from "@/hooks/pos/use-stores";

export default function ProductSheet({
  children,
  storeCountry,
  isOpen,
  onClose,
}: {
  children?: React.ReactNode;
  storeCountry: string;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation("app-store-products");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPrice2, setShowPrice2] = useState(false);
  const [showPrice3, setShowPrice3] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const skuManualOverrideRef = useRef(false);
  const countryConfig = POS_COUNTRY_CONFIG[storeCountry];
  const { productsCompleted } = useProgressStore();
  const { trackStep } = useOnboardingTracker();
  const { createProduct } = useCreateProduct();
  const { currentEmployee } = usePOSSession();
  const activeStoreId = useStore((state) => state.activeStore?.id);
  const { environment } = useActiveStoreEnvironment(activeStoreId);
  const productPermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).products;
  const productLimit = usePlanLimit("products");
  const usageData = useBillingUsageStore((state) => state.usage);
  const setBillingUsage = useBillingUsageStore((state) => state.setUsage);

  function extractRpcCode(value: unknown) {
    const message =
      typeof value === "string"
        ? value
        : value && typeof value === "object" && "message" in value
          ? String((value as { message?: unknown }).message ?? "")
          : "";

    const matches = message.match(/[A-Z_]{3,}/g);
    return matches?.[0] ?? null;
  }

  const productSchema = z.object({
    name: z.string().min(2, t("form.errors.nameRequired")),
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

  function toSkuFromName(name: string) {
    const normalized = String(name || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase()
      .replace(/[^A-Z0-9\s]+/g, " ")
      .trim();

    if (!normalized) return "";

    const parts = normalized.split(/\s+/).filter(Boolean);
    const unitSet = new Set([
      "ML",
      "L",
      "G",
      "KG",
      "MG",
      "OZ",
      "LB",
      "UND",
      "U",
    ]);

    let quantityToken =
      parts.find((part) => /^\d+(ML|L|G|KG|MG|OZ|LB|UND|U)$/.test(part)) ?? "";

    // Support split quantity tokens like: "250 ML"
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
      if (/^\d+$/.test(part) && unitSet.has(parts[index + 1] || ""))
        return false;
      if (unitSet.has(part) && /^\d+$/.test(parts[index - 1] || ""))
        return false;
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

  function normalizeSkuInput(value: string) {
    return String(value || "")
      .toUpperCase()
      .replace(/[^A-Z0-9-]+/g, "")
      .replace(/-+/g, "-")
      .slice(0, 24);
  }

  async function onSubmit(values: ProductFormValues) {
    if (!productPermissions.create) {
      toast.error(t("form.errors.noCreatePermission"));
      return;
    }
    if (
      environment !== "sandbox" &&
      productLimit.hasLimit &&
      productLimit.reached
    ) {
      toast.error(
        t("form.errors.productsLimitReached", {
          used: productLimit.used,
          limit: productLimit.limit,
        }),
      );
      return;
    }
    setLoading(true);
    onClose();

    const normalizedSku = normalizeSkuInput(String(values.sku || ""));
    const fallbackSku = toSkuFromName(values.name);
    const finalSku =
      normalizedSku || fallbackSku || `SKU-${Date.now().toString().slice(-6)}`;

    const result = await createProduct(
      {
        ...values,
        sku: finalSku || undefined,
        employee_id: currentEmployee?.id,
      },
      imageFile,
    );

    if (result?.success) {
      if (usageData) {
        setBillingUsage({
          ...usageData,
          usage: {
            ...usageData.usage,
            products: (usageData.usage.products ?? 0) + 1,
          },
        });
      }
      setImageFile(null);
      setImagePreview(null);
      form.reset();
      skuManualOverrideRef.current = false;
      toast.success(t("form.messages.created"));
    } else {
      const rpcCode = extractRpcCode(result?.error);
      if (environment === "sandbox" && rpcCode === "PLAN_LIMIT_REACHED_PRODUCTS") {
        toast.error(
          t("form.errors.productsLimitReached", {
            used: 10,
            limit: 10,
          }),
        );
      } else {
        toast.error(t("form.messages.createError"));
      }
    }

    setLoading(false);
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
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetTrigger asChild>{children}</SheetTrigger>

        <SheetContent side="right" className="flex flex-col gap-0 p-0 h-dvh">
          <SheetHeader>
            <SheetTitle>{t("form.create.title")}</SheetTitle>
            <SheetDescription>{t("form.create.description")}</SheetDescription>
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
                        <FormLabel>{t("form.fields.name")}</FormLabel>
                        <FormControl>
                          <InputGroup>
                            <InputGroupAddon>
                              <Package2 className="size-4" />
                            </InputGroupAddon>
                            <InputGroupInput
                              placeholder={t("form.fields.name")}
                              value={field.value ?? ""}
                              autoCapitalize="off"
                              onChange={(e) => {
                                const nextName = e.target.value;
                                field.onChange(nextName);
                                if (!skuManualOverrideRef.current) {
                                  form.setValue(
                                    "sku",
                                    toSkuFromName(nextName),
                                    {
                                      shouldDirty: true,
                                    },
                                  );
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
                                onChange={(e) => {
                                  const nextSku = normalizeSkuInput(
                                    e.target.value,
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
                      variant="secondary"
                      className="w-full"
                      onClick={() => setShowPrice2(true)}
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
                          variant="secondary"
                          className="w-full"
                          onClick={() => setShowPrice3(true)}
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
                            <InputGroup>
                              <InputGroupAddon>
                                <Percent className="size-4" />
                              </InputGroupAddon>
                              <InputGroupInput
                                type="text"
                                inputMode="decimal"
                                placeholder={t("form.fields.tax")}
                                value={field.value ?? ""}
                                onChange={(e) =>
                                  field.onChange(
                                    parseMoneyInput(e.target.value),
                                  )
                                }
                              />
                            </InputGroup>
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

                {/* ───────────────────────
               Configuración
            ─────────────────────── */}
                <section className="space-y-3">
                  <h4 className="text-sm font-medium text-muted-foreground">
                    {t("form.sections.configuration")}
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
                            {t("form.fields.trackExpiration")}
                          </FormLabel>
                          <p className="text-sm text-muted-foreground">
                            {t("form.fields.trackExpirationDescription")}
                          </p>
                        </div>
                      </FormItem>
                    )}
                  />
                </section>

                <Button type="submit" disabled={loading} className="w-full">
                  {loading
                    ? t("actions.saving")
                    : t("actions.saveProduct")}
                </Button>
              </form>
            </Form>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
