"use client";

import { Button } from "@/components/ui/button";
import {
  IconMinus,
  IconPackage,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { formatMoneyDisplay } from "@/lib/money";

interface CartItemCardProps {
  item: {
    id: string;
    name: string;
    category?: string;
    sku?: string;
    barcode?: string;
    price: number;
    tax: number;
    quantity: number;
    stock?: number;
    expiration_date: string;
    has_expiration: boolean;
    secondary_price: number | null;
    tertiary_price: number | null;
    image_url: string | null;
  };
  cashRegisterId: string;
  storeCountry: string;
  removeItem: (cashRegisterId: string, itemId: string) => void;
  updateQuantity: (
    cashRegisterId: string,
    itemId: string,
    quantity: number
  ) => void;
}

export function CartItemCard({
  item,
  cashRegisterId,
  storeCountry,
  removeItem,
  updateQuantity,
}: CartItemCardProps) {
  const { t } = useTranslation("checkout", { keyPrefix: "cartItem" });

  const subtotal = item.price * item.quantity;
  const taxAmount = subtotal * (item.tax / 100);
  const total = subtotal + taxAmount;

  return (
    <div className="group relative bg-card border rounded-md p-3 transition-all duration-200">
      {/* IMAGE + TITLE + REMOVE */}
      <div className="flex items-start gap-3 mb-3">
        <div className="flex-shrink-0 w-12 h-12 bg-muted rounded-md flex items-center justify-center overflow-hidden">
          {item.image_url ? (
            <Image
              src={item.image_url || "/placeholder.svg"}
              alt={item.name}
              width={100}
              height={100}
              className="w-full h-full object-cover"
            />
          ) : (
            <IconPackage className="w-5 h-5 text-muted-foreground" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-sm text-foreground leading-tight line-clamp-2">
            {item.name}
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            {item.sku || "No SKU"}
          </p>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => removeItem(cashRegisterId, item.id)}
          className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <IconTrash className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* BARCODE */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3 pb-3 border-b border-border/50">
        <span className="truncate">{item.barcode}</span>
      </div>

      {/* UNIT PRICE */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted-foreground">{t("unitPrice")}</span>
        <span className="text-sm font-medium tabular-nums">
          {formatMoneyDisplay(item.price, storeCountry)}
        </span>
      </div>

      {/* QUANTITY */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-xs text-muted-foreground">{t("quantity")}</span>

        <div className="flex items-center gap-1.5 bg-muted/50 rounded-md p-0.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              updateQuantity(
                cashRegisterId,
                item.id,
                Math.max(1, item.quantity - 1)
              )
            }
            disabled={item.quantity <= 1}
            className="h-7 w-7 p-0 hover:bg-background"
          >
            <IconMinus className="h-3.5 w-3.5" />
          </Button>

          <span className="text-sm font-semibold w-10 text-center tabular-nums">
            {item.quantity}
          </span>

          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              updateQuantity(cashRegisterId, item.id, item.quantity + 1)
            }
            className="h-7 w-7 p-0 hover:bg-background"
          >
            <IconPlus className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* TOTAL */}
      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="flex flex-col">
          <span className="text-xs font-medium text-foreground">
            {t("total")}
          </span>
          <span className="text-xs text-muted-foreground">
            {t("taxIncluded", { tax: item.tax.toFixed(0) })}
          </span>
        </div>

        <div className="text-xl font-bold tabular-nums">
          {formatMoneyDisplay(total, storeCountry)}
        </div>
      </div>
    </div>
  );
}
