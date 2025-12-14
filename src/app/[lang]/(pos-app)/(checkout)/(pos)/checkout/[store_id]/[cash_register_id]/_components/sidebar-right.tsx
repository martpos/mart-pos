"use client";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import {
  IconClearAll,
  IconLayoutGrid,
  IconLayoutList,
  IconShoppingCartSearch,
} from "@tabler/icons-react";
import clsx from "clsx";
import { IconCreditCard } from "@tabler/icons-react";
import * as React from "react";
import { useCartStore } from "../../../../../hooks/use-cart-checkout";
import { useClientReady } from "../../../../../hooks/useClientReady";
import { CartItemCard } from "./cart-item-card";
import { CartItemCardCompact } from "./cart-item-card-compact";
import { CreateSaleModal } from "./create-sale-modal";
import { useTranslation } from "react-i18next";

export const formatCurrency = (
  value: number,
  currency: string = "USD",
  locale?: string
) => {
  try {
    return new Intl.NumberFormat(locale || "es", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)}`;
  }
};

export function SidebarRight({
  currency = "USD",
  locale,
  cashRegisterId,
  storeId,
  sessionId,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  currency?: string;
  locale?: string;
  cashRegisterId: string;
  storeId: string;
  sessionId: string;
}) {
  const {
    subtotal,
    tax,
    total,
    updateQuantity,
    removeItem,
    getItems,
    clearCart,
  } = useCartStore();

  const { t } = useTranslation("checkout", {
    keyPrefix: "sidebarRight",
  });

  const isClient = useClientReady();
  const [compactMode, setCompactMode] = React.useState(true);
  const items = getItems(cashRegisterId);
  const [openSaleModal, setOpenSaleModal] = React.useState(false);

  /* ----------------------------------------------------- */
  /*  SSR FALLBACK                                          */
  /* ----------------------------------------------------- */
  if (!isClient) {
    return (
      <Sidebar
        className="sticky top-0 hidden h-svh border-l lg:flex"
        {...props}
      >
        <SidebarHeader className="border-b h-20 px-4 py-5">
          <h2 className="text-lg font-semibold">{t("testFallbackTitle")}</h2>
        </SidebarHeader>

        <SidebarContent className="flex-1 flex items-center justify-center text-muted-foreground">
          <div className="p-4 space-y-4">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <IconShoppingCartSearch />
                </EmptyMedia>
                <EmptyTitle>{t("emptyTitle")}</EmptyTitle>
                <EmptyDescription>{t("emptyDescription")}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        </SidebarContent>

        <SidebarFooter className="p-4 space-y-2 border-t text-muted-foreground">
          <SidebarSeparator />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>{t("testFallbackProducts")}</span>
              <span className="numeric">0</span>
            </div>

            <div className="flex justify-between">
              <span>{t("subtotal")}:</span>
              <span className="numeric">$0.00</span>
            </div>

            <div className="flex justify-between">
              <span>{t("tax")}:</span>
              <span className="numeric">$0.00</span>
            </div>

            <SidebarSeparator />

            <div className="flex justify-between text-lg font-bold">
              <span>{t("total")}:</span>
              <span className="numeric">$0.00</span>
            </div>
          </div>

          <Button
            variant="default"
            size="lg"
            disabled
            className="w-full opacity-70 bg-green-500 hover:bg-green-500/80"
          >
            <IconCreditCard className="mr-2 h-5 w-5" />
            {t("processSale")} — $0.00
          </Button>
        </SidebarFooter>
      </Sidebar>
    );
  }

  /* ----------------------------------------------------- */
  /*  UI NORMAL                                             */
  /* ----------------------------------------------------- */

  return (
    <Sidebar className="sticky top-0 hidden h-svh border-l lg:flex" {...props}>
      {/* HEADER */}
      <SidebarHeader className="border-b px-4 flex justify-center h-20">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t("title")}</h2>

          <ButtonGroup>
            <Button
              variant="outline"
              size="sm"
              title={
                compactMode ? t("viewButtonDetailed") : t("viewButtonCompact")
              }
              onClick={() => setCompactMode((prev) => !prev)}
            >
              {t("viewLabel")}
              {compactMode ? (
                <IconLayoutList className="h-5 w-5" />
              ) : (
                <IconLayoutGrid className="h-5 w-5" />
              )}
            </Button>

            <Button
              size={"icon-sm"}
              disabled={items.length === 0}
              onClick={() => clearCart(cashRegisterId)}
              variant={"outline"}
            >
              <IconClearAll />
            </Button>
          </ButtonGroup>
        </div>
      </SidebarHeader>

      {/* CONTENT */}
      <SidebarContent className="flex-1 overflow-auto">
        <div
          className={clsx("", {
            "p-4 space-y-4": !compactMode && items.length !== 0,
          })}
        >
          {items?.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <IconShoppingCartSearch />
                </EmptyMedia>
                <EmptyTitle>{t("emptyTitle")}</EmptyTitle>
                <EmptyDescription>{t("emptyDescription")}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : compactMode ? (
            items.map((item, i) => (
              <CartItemCardCompact
                key={i}
                cashRegisterId={cashRegisterId}
                currency={currency}
                formatCurrency={formatCurrency}
                item={item}
                locale={locale!}
                removeItem={removeItem}
                updateQuantity={updateQuantity}
              />
            ))
          ) : (
            items.map((item) => (
              <CartItemCard
                key={item.id}
                cashRegisterId={cashRegisterId}
                currency={currency}
                formatCurrency={formatCurrency}
                item={item}
                locale={locale!}
                removeItem={removeItem}
                updateQuantity={updateQuantity}
              />
            ))
          )}
        </div>
      </SidebarContent>

      {/* FOOTER */}
      <SidebarFooter className="p-4 space-y-2 border-t">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>
              {items.length === 1
                ? t("productsLabelSingular")
                : t("productsLabelPlural")}
              :
            </span>
            <span className="numeric">{items.length}</span>
          </div>

          <div className="flex justify-between">
            <span>{t("subtotal")}:</span>
            <span className="numeric">
              {formatCurrency(subtotal(cashRegisterId), currency, locale)}
            </span>
          </div>

          <div className="flex justify-between">
            <span>{t("tax")}:</span>
            <span className="numeric">
              {formatCurrency(tax(cashRegisterId), currency, locale)}
            </span>
          </div>

          <div className="flex justify-between">
            <span>{t("discount")}:</span>
            <span className="numeric">
              {formatCurrency(0, currency, locale)}
            </span>
          </div>

          <SidebarSeparator />

          <div className="flex justify-between text-lg font-bold">
            <span>{t("total")}:</span>
            <span className="numeric">
              {formatCurrency(total(cashRegisterId), currency, locale)}
            </span>
          </div>
        </div>

        <Button
          variant="default"
          size="lg"
          disabled={items.length === 0}
          onClick={() => setOpenSaleModal(true)}
        >
          {t("processSale")}
        </Button>

        <CreateSaleModal
          open={openSaleModal}
          onClose={() => setOpenSaleModal(false)}
          storeId={storeId}
          cashRegisterId={cashRegisterId}
          sessionId={sessionId}
          currency={currency}
          locale={locale}
        />
      </SidebarFooter>
    </Sidebar>
  );
}
