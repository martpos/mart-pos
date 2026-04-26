"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  buildSellableKey,
  formatStockQuantity,
  formatStockQuantityInput,
  getStockQuantityInputExample,
  MAX_STOCK_QTY_DECIMALS,
  parseStockQuantityInput,
  resolveStockMovementTarget,
  type SellableProduct,
} from "@features/inventory";
import { POS_COUNTRY_CONFIG, type CountryCode } from "@/lib/geo/country-config";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import { formatMoneyDisplay } from "@/lib/finance/money";
import { Text } from "@/components/common/typography";
import { getSellableCartName } from "./product-card-search.helpers";

const MAX_QTY_DIGITS = 12;

interface BulkCartQuantityDialogProps {
  open: boolean;
  product: SellableProduct | null;
  selectedPrice: number | null;
  storeCountry: CountryCode;
  onOpenChange: (open: boolean) => void;
  onConfirm: (payload: {
    product: SellableProduct;
    selectedPrice: number;
    quantity: number;
  }) => void;
}

export function buildSellCartItem(
  product: SellableProduct,
  selectedPrice: number,
  quantity = 1,
) {
  return {
    id: product.sellable_key ?? buildSellableKey(product),
    product_id: product.id,
    sellable_id: product.sellable_id,
    sellable_type: product.sellable_type,
    presentation_id: product.presentation_id,
    name: getSellableCartName(product),
    parent_name: product.parent_product_name ?? null,
    sku: product.sku ?? "",
    price: selectedPrice,
    original_price: selectedPrice,
    cost: product.cost_price ?? null,
    tax: product.tax,
    barcode: product.barcode ?? "",
    category: product.category_name ?? "",
    quantity,
    on_hand: product.on_hand,
    product_kind: product.product_kind,
    sale_unit_label: product.sale_unit_label,
    inventory_unit_label: product.inventory_unit_label,
    measure_unit_code:
      product.product_kind === "bulk"
        ? (product.bulk_config?.measure_unit_code ?? null)
        : "unit",
    unit_factor: product.unit_factor,
    variant_attributes: product.variant_attributes,
    tracks_inventory: product.tracks_inventory,
    quantity_step: product.bulk_config?.quantity_step ?? 1,
    min_quantity: product.bulk_config?.min_quantity ?? 1,
    secondary_price: product.secondary_price ?? null,
    tertiary_price: product.tertiary_price ?? null,
    image_url: product.image_url ?? null,
    expiration_date: "",
    has_expiration: product.has_expiration ?? false,
    last_updated: new Date().toISOString(),
  };
}

export function BulkCartQuantityDialog({
  open,
  product,
  selectedPrice,
  storeCountry,
  onOpenChange,
  onConfirm,
}: BulkCartQuantityDialogProps) {
  const { t } = useTranslation("app-sell");
  const [rawQtyInput, setRawQtyInput] = useState("");
  const [hasExplicitDecimalInput, setHasExplicitDecimalInput] = useState(false);

  const currencyConfig =
    POS_COUNTRY_CONFIG[storeCountry] ?? POS_COUNTRY_CONFIG.CO;
  const stockTarget = useMemo(
    () => (product ? resolveStockMovementTarget(product) : null),
    [product],
  );
  const quantityDescriptionKey = useMemo(() => {
    switch (stockTarget?.measureUnitCode) {
      case "kg":
      case "lb":
      case "oz":
      case "g":
        return "productCard.bulkModal.descriptions.weight";
      case "m":
      case "cm":
        return "productCard.bulkModal.descriptions.length";
      case "l":
      case "ml":
      case "gal":
        return "productCard.bulkModal.descriptions.volume";
      case "unit":
      default:
        return "productCard.bulkModal.descriptions.generic";
    }
  }, [stockTarget?.measureUnitCode]);
  const readableUnitLabel = useMemo(() => {
    const measureUnitCode = stockTarget?.measureUnitCode;

    if (!measureUnitCode) {
      return stockTarget?.unitLabel ?? t("productCard.bulkModal.defaultUnit");
    }

    return t(`productCard.bulkModal.units.${measureUnitCode}`, {
      defaultValue:
        stockTarget?.unitLabel ?? t("productCard.bulkModal.defaultUnit"),
    });
  }, [stockTarget?.measureUnitCode, stockTarget?.unitLabel, t]);
  const parsedQtyPreview = useMemo(
    () =>
      parseStockQuantityInput(rawQtyInput, {
        quantityStep: stockTarget?.quantityStep ?? 1,
        allowScaledIntegerShortcut: false,
        measureUnitCode: stockTarget?.measureUnitCode,
        decimalSeparator: currencyConfig.decimalSeparator,
        thousandSeparator: currencyConfig.thousandSeparator,
        explicitDecimal: hasExplicitDecimalInput,
      }),
    [
      currencyConfig.decimalSeparator,
      currencyConfig.thousandSeparator,
      hasExplicitDecimalInput,
      rawQtyInput,
      stockTarget?.measureUnitCode,
      stockTarget?.quantityStep,
    ],
  );
  const estimatedTotal = useMemo(() => {
    if (selectedPrice == null || parsedQtyPreview == null) return null;
    const subtotal = Number((selectedPrice * parsedQtyPreview).toFixed(2));
    const taxAmount = Number(
      (subtotal * (((product?.tax ?? 0) as number) / 100)).toFixed(2),
    );
    return Number((subtotal + taxAmount).toFixed(2));
  }, [parsedQtyPreview, product?.tax, selectedPrice]);

  useEffect(() => {
    if (!open) {
      setRawQtyInput("");
      setHasExplicitDecimalInput(false);
    }
  }, [open]);

  const handleConfirm = () => {
    if (!product || selectedPrice == null || parsedQtyPreview == null) return;
    onConfirm({ product, selectedPrice, quantity: parsedQtyPreview });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {t("productCard.bulkModal.title", {
              product: product?.name ?? "",
            })}
          </DialogTitle>
          <DialogDescription>
            {t(quantityDescriptionKey, {
              unit: readableUnitLabel,
            })}
          </DialogDescription>
        </DialogHeader>

        <FieldSet>
          <FieldGroup>
            <Field>
              <FieldLabel>
                {t("productCard.bulkModal.quantity", {
                  unit: readableUnitLabel,
                })}
              </FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <InputGroupText>
                    {stockTarget?.unitLabel ??
                      t("productCard.bulkModal.defaultUnit")}
                  </InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  value={rawQtyInput}
                  inputMode="decimal"
                  placeholder="0"
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    const compact = nextValue.replace(/\s+/g, "");
                    if (!/^[\d.,]*$/.test(compact)) return;

                    const digitCount = compact.replace(/\D/g, "").length;
                    if (digitCount > MAX_QTY_DIGITS) return;

                    const formattedValue = formatStockQuantityInput(nextValue, {
                      decimalSeparator: currencyConfig.decimalSeparator,
                      thousandSeparator: currencyConfig.thousandSeparator,
                      maxDecimals: MAX_STOCK_QTY_DECIMALS,
                      measureUnitCode: stockTarget?.measureUnitCode,
                      explicitDecimal: hasExplicitDecimalInput,
                    });

                    setRawQtyInput(formattedValue);
                    if (
                      hasExplicitDecimalInput &&
                      !formattedValue.includes(currencyConfig.decimalSeparator)
                    ) {
                      setHasExplicitDecimalInput(false);
                    }
                  }}
                  onKeyDown={(event) => {
                    if (
                      event.key === currencyConfig.decimalSeparator ||
                      event.key === "." ||
                      event.key === ","
                    ) {
                      setHasExplicitDecimalInput(true);
                    }
                  }}
                />
              </InputGroup>
              <FieldDescription>
                {stockTarget?.helperKind === "bulk"
                  ? t("productCard.bulkModal.quantityHelp", {
                      unit: readableUnitLabel,
                      example: t(
                        `productCard.bulkModal.examples.${stockTarget.measureUnitCode}`,
                        {
                          example: formatStockQuantity(
                            Number(
                              getStockQuantityInputExample(
                                stockTarget.measureUnitCode,
                              ),
                            ),
                            currencyConfig.locale,
                          ),
                        },
                      ),
                    })
                  : ""}
              </FieldDescription>
            </Field>

            <Field className="rounded-lg border border-border/60 bg-muted/30 p-4">
              <FieldLabel>
                {t("productCard.bulkModal.unitPrice", {
                  price:
                    selectedPrice != null
                      ? formatMoneyDisplay(selectedPrice, storeCountry)
                      : formatMoneyDisplay(0, storeCountry),
                  unit: readableUnitLabel,
                })}
              </FieldLabel>
              {parsedQtyPreview !== null ? (
                <>
                  <Text variant={"muted"}>
                    {t("productCard.bulkModal.summary.inline", {
                      quantity: formatStockQuantity(
                        parsedQtyPreview,
                        currencyConfig.locale,
                      ),
                      unit: readableUnitLabel,
                      total: formatMoneyDisplay(estimatedTotal, storeCountry),
                    })}
                  </Text>
                </>
              ) : (
                <FieldDescription>
                  {t("productCard.bulkModal.summary.empty")}
                </FieldDescription>
              )}
            </Field>
          </FieldGroup>
        </FieldSet>

        <DialogFooter className="pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("actions.cancel")}
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={
              !product || selectedPrice == null || parsedQtyPreview == null
            }
          >
            {t("actions.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
