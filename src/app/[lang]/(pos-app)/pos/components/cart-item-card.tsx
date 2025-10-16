"use client";

import { Minus, Plus, Trash2, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

interface CartItemCardProps {
  item: {
    id: string;
    name: string;
    category: string;
    sku: string;
    barcode: string;
    price: number;
    tax: number;
    quantity: number;
    image?: string;
  };
  cashRegisterId: string;
  currency: string;
  locale: string;
  removeItem: (cashRegisterId: string, itemId: string) => void;
  updateQuantity: (
    cashRegisterId: string,
    itemId: string,
    quantity: number
  ) => void;
  formatCurrency: (amount: number, currency: string, locale: string) => string;
}

export function CartItemCard({
  item,
  cashRegisterId,
  currency,
  locale,
  removeItem,
  updateQuantity,
  formatCurrency,
}: CartItemCardProps) {
  const subtotal = item.price * item.quantity;
  const taxAmount = subtotal * (item.tax / 100);
  const total = subtotal + taxAmount;

  return (
    <div className="group relative bg-card border rounded-md p-3 transition-all duration-200">
      {/* Header: Image, Name, and Delete Button */}
      <div className="flex items-start gap-3 mb-3">
        {/* Compact Product Image */}
        <div className="flex-shrink-0 w-12 h-12 bg-muted rounded-md flex items-center justify-center overflow-hidden">
          {item.image ? (
            <Image
              src={item.image || "/placeholder.svg"}
              alt={item.name}
              width={100}
              height={100}
              className="w-full h-full object-cover"
            />
          ) : (
            <Package className="w-5 h-5 text-muted-foreground/40" />
          )}
        </div>

        {/* Product Name and Category */}
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-sm text-foreground leading-tight line-clamp-2">
            {item.name}
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            {item.category}
          </p>
        </div>

        {/* Delete Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => removeItem(cashRegisterId, item.id)}
          className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* SKU and Barcode - Compact */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3 pb-3 border-b border-border/50">
        <span className="truncate">{item.barcode}</span>
      </div>

      {/* Price per unit */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted-foreground">Precio unitario</span>
        <span className="text-sm font-medium text-foreground tabular-nums">
          {formatCurrency(item.price, currency, locale)}
        </span>
      </div>

      {/* Quantity Controls - Full Width */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-xs text-muted-foreground">Cantidad</span>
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
            <Minus className="h-3.5 w-3.5" />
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
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Total Price - Prominent */}
      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="flex flex-col">
          <span className="text-xs font-medium text-foreground">Total</span>
          <span className="text-xs text-muted-foreground">
            IVA {item.tax.toFixed(0)}% incl.
          </span>
        </div>
        <div className="text-xl numeric font-bold text-foreground tabular-nums">
          {formatCurrency(total, currency, locale)}
        </div>
      </div>
    </div>
  );
}
