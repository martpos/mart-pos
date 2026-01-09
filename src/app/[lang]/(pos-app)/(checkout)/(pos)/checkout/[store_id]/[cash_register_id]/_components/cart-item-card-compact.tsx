"use client";

import { Button } from "@/components/ui/button";
import { IconMinus, IconPlus, IconTag, IconX } from "@tabler/icons-react";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { formatMoneyDisplay } from "@/lib/money";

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

export function CartItemCardCompact({
  item,
  cashRegisterId,
  storeCountry,
  removeItem,
  updateQuantity,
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
          <IconTag className="w-5 h-5 text-muted-foreground" />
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
              {formatMoneyDisplay(item.price, storeCountry)}
            </span>
            <span className="font-semibold">
              {formatMoneyDisplay(total, storeCountry)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
