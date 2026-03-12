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
  const productPermissions = getRolePermissionPolicy(
    currentEmployee?.role,
  ).products;
  const productLimit = usePlanLimit("products");
  const usageData = useBillingUsageStore((state) => state.usage);
  const setBillingUsage = useBillingUsageStore((state) => state.setUsage);

  const productSchema = z.object({
    name: z.string().min(2, "El nombre es obligatorio"),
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
      toast.error("No tienes permisos para crear productos");
      return;
    }
    if (productLimit.hasLimit && productLimit.reached) {
      toast.error(
        `Límite de productos alcanzado (${productLimit.used} de ${productLimit.limit}).`,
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
      toast.success("Producto creado correctamente");
    } else {
      toast.error("Ocurrió un error al crear el producto");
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
            <SheetTitle>{"Crear producto"}</SheetTitle>
            <SheetDescription>{"Registra un producto para vender en tu tienda"}</SheetDescription>
          </SheetHeader>
          <div className="grid flex-1 overflow-y-auto auto-rows-min gap-6 px-4 pb-4">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-6 space-y-8"
              >
                <section className="space-y-4">
                  <h4 className="text-sm font-medium text-muted-foreground">
                    {"Datos básicos"}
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
                        <FormLabel>{"Nombre"}</FormLabel>
                        <FormControl>
                          <InputGroup>
                            <InputGroupAddon>
                              <Package2 className="size-4" />
                            </InputGroupAddon>
                            <InputGroupInput
                              placeholder="Nombre"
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
                          <FormLabel>{"Código de barras"}</FormLabel>
                          <FormControl>
                            <InputGroup>
                              <InputGroupAddon>
                                <Barcode className="size-4" />
                              </InputGroupAddon>
                              <InputGroupInput
                                placeholder="Código de barras"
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
                          <FormLabel>{"SKU"}</FormLabel>
                          <FormControl>
                            <InputGroup>
                              <InputGroupAddon>
                                <Tag className="size-4" />
                              </InputGroupAddon>
                              <InputGroupInput
                                placeholder="SKU"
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
                    {"Precios"}
                  </h4>

                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <CurrencyField
                        label={"Precio"}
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
                      + {"Agregar segundo precio"}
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
                            label={"Precio 2"}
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
                          + {"Agregar tercer precio"}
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
                            label={"Precio 3"}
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
                            label={"Costo"}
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
                          <FormLabel>{"Impuesto"}</FormLabel>
                          <FormControl>
                            <InputGroup>
                              <InputGroupAddon>
                                <Percent className="size-4" />
                              </InputGroupAddon>
                              <InputGroupInput
                                type="text"
                                inputMode="decimal"
                                placeholder="Impuesto"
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
                    {"Resumen de precios"}
                  </h5>

                  <div className="space-y-2 text-sm">
                    {/* Precio principal */}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {"Precio"}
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
                          {"Precio 2"}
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
                          {"Precio 3"}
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
                      {`Incluye % de impuesto`}
                    </p>
                  )}
                </section>

                {/* ───────────────────────
               Configuración
            ─────────────────────── */}
                <section className="space-y-3">
                  <h4 className="text-sm font-medium text-muted-foreground">
                    {"Configuración"}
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
                            {"Controlar vencimiento"}
                          </FormLabel>
                          <p className="text-sm text-muted-foreground">
                            {"Activa esta opción si el producto requiere fecha de vencimiento"}
                          </p>
                        </div>
                      </FormItem>
                    )}
                  />
                </section>

                <Button type="submit" disabled={loading} className="w-full">
                  {loading
                    ? "Guardando..."
                    : "Guardar producto"}
                </Button>
              </form>
            </Form>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
