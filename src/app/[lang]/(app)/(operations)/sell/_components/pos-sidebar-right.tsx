"use client";
import { useCartStore } from "@/pos/hooks/use-cart-checkout";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { useCashRegisterStore } from "@/pos/hooks/use-cash-register-store";
import {
  IconHistory,
  IconMinus,
  IconPlus,
  IconTag,
  IconTrash,
  IconPencil,
  IconFileText,
  IconRefresh,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { usePOSSales, buildLocalSale } from "@/pos/hooks/use-pos-sales";
import { useStore } from "@/pos/hooks/use-stores";
import { POS_COUNTRY_CONFIG } from "@/lib/country-config";
import { downloadSalePdf } from "@/pos/lib/sale-pdf";
import { toast } from "sonner";

export function SidebarRight({
  highlightId,
  sessionId,
}: {
  highlightId?: string | null;
  sessionId?: string | null;
}) {
  const { selectedRegister } = useCashRegisterStore();
  const {
    getItems,
    removeItem,
    updateQuantity,
    updatePrice,
    subtotal,
    tax,
    total,
    clearCart,
  } = useCartStore();
  const { activeStore } = useStore();
  const { addSale, getSales, syncSale, syncPending } = usePOSSales();
  const { getSession } = useCashRegisterStore();
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState("1");
  const [editPrice, setEditPrice] = useState("0");
  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [inlineQty, setInlineQty] = useState("1");
  const [openSaleModal, setOpenSaleModal] = useState(false);
  const [method, setMethod] = useState<"cash" | "card">("cash");
  const [received, setReceived] = useState<number | "">("");
  const [receiptType, setReceiptType] = useState<"ticket" | "pdf">("ticket");

  const MAX_QTY = 999;
  const isQtyInvalid = (value: string) => {
    const qty = Number(value);
    return !Number.isFinite(qty) || qty <= 0 || qty > MAX_QTY;
  };
  const overstocked = (item: (typeof cartItems)[number]) =>
    item.quantity > item.on_hand;

  const cartItems = selectedRegister ? getItems(selectedRegister.id) : [];
  const subtotalValue = selectedRegister ? subtotal(selectedRegister.id) : 0;
  const taxValue = selectedRegister ? tax(selectedRegister.id) : 0;
  const totalValue = selectedRegister ? total(selectedRegister.id) : 0;
  const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const recentSales = selectedRegister ? getSales(selectedRegister.id) : [];
  const storeCountry = (activeStore as any)?.country ?? "US";
  const currencySymbol =
    POS_COUNTRY_CONFIG[storeCountry]?.symbol ?? "$";
  const resolvedSessionId =
    activeStore && selectedRegister
      ? getSession(activeStore.id, selectedRegister.id)?.sessionId ?? sessionId
      : sessionId ?? null;

  useEffect(() => {
    if (selectedRegister) {
      syncPending(selectedRegister.id);
    }
  }, [selectedRegister, syncPending]);

  const openEditModal = (item: typeof cartItems[number]) => {
    setEditingItemId(item.id);
    setEditQty(String(item.quantity));
    setEditPrice(String(item.price));
  };

  const applyQuantity = (itemId: string, value: number) => {
    if (!selectedRegister) return;
    const safe = Math.max(0, Math.min(MAX_QTY, value));
    updateQuantity(selectedRegister.id, itemId, safe);
  };

  const saveEdit = () => {
    if (!selectedRegister || !editingItemId) return;
    const qty = Number(editQty);
    const price = Number(editPrice);
    if (isQtyInvalid(editQty)) return;
    if (!Number.isFinite(price) || price < 0) return;
    updateQuantity(selectedRegister.id, editingItemId, qty);
    updatePrice(selectedRegister.id, editingItemId, price);
    setEditingItemId(null);
  };

  const handleConfirmSale = async () => {
    if (!selectedRegister || cartItems.length === 0 || !activeStore) return;
    if (!resolvedSessionId) {
      toast.error("Debes abrir la caja para cobrar");
      return;
    }
    if (method === "cash" && received !== "" && Number(received) < totalValue) {
      toast.error("Monto insuficiente");
      return;
    }

    const items = cartItems.map((item) => ({
      product_id: item.id,
      qty: item.quantity,
      unit_price: item.price,
      discount: 0,
      tax: item.price * (item.tax / 100) * item.quantity,
      name: item.name,
    }));

    const sale = buildLocalSale({
      storeId: activeStore.id,
      cashRegisterId: selectedRegister.id,
      sessionId: resolvedSessionId,
      method,
      receiptType,
      items,
    });

    addSale(sale);
    clearCart(selectedRegister.id);
    setOpenSaleModal(false);
    setReceived("");

    // Sync in background
    syncSale(sale.id);
  };

  return (
    <Sidebar
      side="right"
      className="sticky top-0 hidden h-svh border-l lg:flex transition-shadow"
    >
      <SidebarHeader className="border-b px-4 flex justify-center h-16">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Venta</h2>

          <div className="flex">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  size="icon-lg"
                  className="text-muted-foreground"
                  variant="secondary"
                >
                  <IconHistory />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm font-medium">Ventas recientes</div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() =>
                      selectedRegister && syncPending(selectedRegister.id)
                    }
                  >
                    <IconRefresh className="h-4 w-4" />
                  </Button>
                </div>
                <div className="space-y-2 max-h-64 overflow-auto">
                  {recentSales.length === 0 && (
                    <div className="text-xs text-muted-foreground">
                      No hay ventas aún.
                    </div>
                  )}
                  {recentSales.map((sale) => (
                    <div
                      key={sale.id}
                      className="flex items-center justify-between border rounded-md px-2 py-1.5"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate">
                          {new Date(sale.createdAt).toLocaleString()}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {currencySymbol}
                          {sale.total.toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "text-[10px] px-2 py-0.5 rounded-full",
                            sale.status === "synced" &&
                              "bg-emerald-500/10 text-emerald-700",
                            sale.status === "pending" &&
                              "bg-amber-500/10 text-amber-700",
                            sale.status === "failed" &&
                              "bg-red-500/10 text-red-700",
                          )}
                        >
                          {sale.status === "synced"
                            ? "Sincronizada"
                            : sale.status === "pending"
                              ? "Pendiente"
                              : "Fallida"}
                        </span>
                        {sale.status === "failed" && (
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => syncSale(sale.id)}
                          >
                            <IconRefresh className="h-4 w-4" />
                          </Button>
                        )}
                        {sale.status === "synced" &&
                          sale.receiptType === "pdf" && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() =>
                                downloadSalePdf({
                                  saleId: sale.remoteSaleId || sale.id,
                                  storeName: activeStore?.name || "Venta",
                                  createdAt: sale.createdAt,
                                  method: sale.method,
                                  items: sale.items.map((i) => ({
                                    name: i.name,
                                    qty: i.qty,
                                    price: i.unit_price,
                                    total: i.unit_price * i.qty,
                                  })),
                                  subtotal: sale.subtotal,
                                  tax: sale.tax,
                                  total: sale.total,
                                  currencySymbol,
                                })
                              }
                            >
                              <IconFileText className="h-4 w-4" />
                            </Button>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="flex-1 overflow-auto">
        <div className="divide-y">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className={cn(
                "flex h-16 items-center gap-3 p-4 transition-colors",
                highlightId === item.id &&
                  "bg-primary/10 ring-2 ring-primary/40 animate-pulse",
              )}
            >
              <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center overflow-hidden">
                {item.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <IconTag className="h-6 w-6 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.name}</p>
                <div className="flex items-center gap-2">
                  <p className="text-xs text-muted-foreground">
                    $
                    {item.price.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                  {overstocked(item) && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400">
                      Sobre stock
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7 bg-transparent"
                  onClick={() =>
                    updateQuantity(
                      selectedRegister?.id ?? "",
                      item.id,
                      item.quantity - 1,
                    )
                  }
                >
                  <IconMinus className="h-3 w-3" />
                </Button>
                <div className="w-12">
                  {inlineEditId === item.id ? (
                    <Input
                      className={cn(
                        "h-7 w-12 text-center text-sm px-1 tabular-nums",
                        isQtyInvalid(inlineQty) && "border-destructive",
                      )}
                      type="number"
                      min="1"
                      max={MAX_QTY}
                      value={inlineQty}
                      autoFocus
                      onChange={(e) => setInlineQty(e.target.value)}
                      onBlur={() => {
                        const qty = Number(inlineQty);
                        if (!isQtyInvalid(inlineQty))
                          applyQuantity(item.id, qty);
                        setInlineEditId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const qty = Number(inlineQty);
                          if (!isQtyInvalid(inlineQty))
                            applyQuantity(item.id, qty);
                          setInlineEditId(null);
                        }
                        if (e.key === "Escape") {
                          setInlineEditId(null);
                        }
                      }}
                    />
                  ) : (
                    <span
                      className="w-12 inline-flex justify-center text-sm cursor-pointer tabular-nums"
                      onDoubleClick={() => {
                        setInlineEditId(item.id);
                        setInlineQty(String(item.quantity));
                      }}
                    >
                      {item.quantity}
                    </span>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7 bg-transparent"
                  onClick={() =>
                    updateQuantity(
                      selectedRegister?.id ?? "",
                      item.id,
                      item.quantity + 1,
                    )
                  }
                >
                <IconPlus className="h-3 w-3" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground"
              onClick={() => openEditModal(item)}
            >
              <IconPencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive"
              onClick={() =>
                  removeItem(selectedRegister?.id ?? "", item.id)
                }
              >
                <IconTrash className="h-4 w-4" />
              </Button>
          </div>
        ))}
      </div>
    </SidebarContent>
      <SidebarFooter className="p-4 space-y-2 border-t">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Productos</span>
            <span>{totalItems}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>
              $
              {subtotalValue.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground"> Impuesto</span>
            <span>
              $
              {taxValue.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">Descuento</span>
            <span>$0.00</span>
          </div>

          <div className="border-t border-dashed" />

          <div className="flex justify-between text-xl font-bold">
            <span>Total</span>
            <span>
              $
              {totalValue.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>

        <Button
          variant="default"
          size="lg"
          className="w-full bg-blue-700 text-white hover:bg-blue-700/80"
          onClick={() => setOpenSaleModal(true)}
        >
          Cobrar
        </Button>
      </SidebarFooter>

      <Dialog open={openSaleModal} onOpenChange={setOpenSaleModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar venta</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 px-3 bg-muted/30 rounded-lg border">
              <span className="text-sm text-muted-foreground">Total</span>
              <strong className="text-lg font-semibold">
                {currencySymbol}
                {totalValue.toLocaleString()}
              </strong>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant={method === "cash" ? "default" : "outline"}
                onClick={() => setMethod("cash")}
                className="flex-1"
              >
                Efectivo
              </Button>
              <Button
                type="button"
                variant={method === "card" ? "default" : "outline"}
                onClick={() => setMethod("card")}
                className="flex-1"
              >
                Tarjeta
              </Button>
            </div>

            {method === "cash" && (
              <Input
                type="number"
                placeholder="Monto recibido"
                value={received}
                onChange={(e) =>
                  setReceived(
                    e.target.value === "" ? "" : Number(e.target.value),
                  )
                }
                min={0}
              />
            )}

            <div className="flex gap-2">
              <Button
                type="button"
                variant={receiptType === "ticket" ? "default" : "outline"}
                onClick={() => setReceiptType("ticket")}
                className="flex-1"
              >
                Ticket
              </Button>
              <Button
                type="button"
                variant={receiptType === "pdf" ? "default" : "outline"}
                onClick={() => setReceiptType("pdf")}
                className="flex-1"
              >
                PDF
              </Button>
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setOpenSaleModal(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleConfirmSale}
              disabled={!selectedRegister || cartItems.length === 0}
              className="bg-green-600 hover:bg-green-700"
            >
              Confirmar venta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!editingItemId}
        onOpenChange={(open) => !open && setEditingItemId(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar producto</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Cantidad</div>
                <Input
                  type="number"
                  min="1"
                  max={MAX_QTY}
                  value={editQty}
                  onChange={(e) => setEditQty(e.target.value)}
                  className={cn(isQtyInvalid(editQty) && "border-destructive")}
                />
                <div className="text-[11px] text-muted-foreground">
                  Máximo {MAX_QTY} unidades
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Precio</div>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2">
              {[1, 3, 5].map((delta) => (
                <Button
                  key={delta}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const current = Number(editQty) || 0;
                    const next = Math.min(MAX_QTY, current + delta);
                    setEditQty(String(next));
                  }}
                >
                  +{delta}
                </Button>
              ))}
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button
              variant="outline"
              onClick={() => setEditingItemId(null)}
            >
              Cancelar
            </Button>
            <Button onClick={saveEdit}>Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Sidebar>
  );
}
