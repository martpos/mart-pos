"use client";

import { Button } from "@/components/ui/button";
import { IconMinus, IconPlus, IconX } from "@tabler/icons-react";
import Image from "next/image";
import { useTranslation } from "react-i18next";

interface CartItemCardCompactProps {
  item: {
    id: string;
    name: string;
    category?: string;
    sku?: string;
    barcode?: string;
    price: number;
    tax: number;
    quantity: number;
    image?: string;
  };
  cashRegisterId: string;
  currency?: string;
  locale?: string;
  removeItem: (cashRegisterId: string, itemId: string) => void;
  updateQuantity: (
    cashRegisterId: string,
    itemId: string,
    quantity: number
  ) => void;
  formatCurrency: (amount: number, currency: string, locale: string) => string;
}

export function CartItemCardCompact({
  item,
  cashRegisterId,
  removeItem,
  updateQuantity,
  formatCurrency,
  currency,
  locale,
}: CartItemCardCompactProps) {
  const total = item.price * item.quantity;
  const { t } = useTranslation("checkout", {
    keyPrefix: "cartItemCompact",
  });

  const handleIncrement = () => {
    updateQuantity(cashRegisterId, item.id, item.quantity + 1);
  };

  const handleDecrement = () => {
    if (item.quantity > 1) {
      updateQuantity(cashRegisterId, item.id, item.quantity - 1);
    }
  };

  const handleRemove = () => {
    removeItem(cashRegisterId, item.id);
  };

  return (
    <div className="group flex items-center gap-2 p-2 border-b border-border/50 hover:bg-muted/50 transition-colors">
      {/* Product Image */}
      <div className="relative w-10 h-10 flex-shrink-0 rounded overflow-hidden bg-muted">
        {item.image ? (
          <Image
            src={item.image || "/placeholder.svg"}
            alt={item.name}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-[10px]">
            IMG
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        {/* Title + Remove */}
        <div className="flex items-start justify-between gap-1">
          <h4 className="text-sm font-medium leading-tight truncate flex-1">
            {item.name}
          </h4>

          <Button
            variant="ghost"
            size="icon"
            onClick={handleRemove}
            title={t("remove")}
            className="h-6 w-6 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <IconX className="h-3 w-3" />
          </Button>
        </div>

        {/* Quantity + prices */}
        <div className="flex items-center justify-between gap-2">
          {/* Quantity selector */}
          <div className="flex items-center gap-1 bg-muted rounded">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDecrement}
              disabled={item.quantity <= 1}
              className="h-6 w-6 hover:bg-background"
            >
              <IconMinus className="h-3 w-3" />
            </Button>

            <span className="text-xs font-medium w-6 text-center">
              {item.quantity}
            </span>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleIncrement}
              className="h-6 w-6 hover:bg-background"
            >
              <IconPlus className="h-3 w-3" />
            </Button>
          </div>

          {/* Prices */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">
              {formatCurrency(item.price, currency!, locale!)}
            </span>
            <span className="font-semibold">
              {formatCurrency(total, currency!, locale!)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
