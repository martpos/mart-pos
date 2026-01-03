"use client";

import { createClient } from "@/lib/supabase/client";
import { useQueryState } from "nuqs";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import i18nConfig from "@/i18n-config";
import { IconFileSearch } from "@tabler/icons-react";
import { IconFileX, IconLoader, IconSearch } from "@tabler/icons-react";
import { useCurrentLocale } from "next-i18n-router/client";
import { printThermalTicket } from "../../(checkout)/libs/print-ticket";

export default function Page() {
  const [invoiceId, setInvoiceId] = useQueryState("invoiceId");
  const [autoSearch, setAutoSearch] = useQueryState("autoSearch"); // ← NUEVO
  const [sale, setSale] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const lang = useCurrentLocale(i18nConfig);
  const { t } = useTranslation("invoice-search", {
    keyPrefix: "invoiceSearch",
  });

  // ====== AUTOSEARCH LOGIC ======
  useEffect(() => {
    if (autoSearch === "on" && invoiceId?.trim()) {
      handleSearch();
      setAutoSearch(null); // limpiar para no repetir
    }
  }, [autoSearch, invoiceId]);

  async function handleSearch() {
    if (!invoiceId?.trim()) {
      setError(t("form.error_invalid"));
      setSale(null);
      return;
    }

    setError("");
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("get_sale_by_id", {
        p_sale_id: invoiceId.trim().replace(/\s+/g, ""),
      });

      if (error || !data) {
        setError(t("form.error_not_found"));
        setSale(null);
      } else {
        setSale(data);
      }
    } catch (err: any) {
      setError(`${t("form.error_generic")} ${err.message}`);
      setSale(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-6 py-16 space-y-10">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">{t("page.title")}</h1>
        <p className="text-muted-foreground text-base">
          {t("page.description")}
        </p>
      </div>

      {/* Search Bar */}
      <div className="flex justify-center">
        <InputGroup className="w-full sm:max-w-md">
          <InputGroupInput
            placeholder={t("form.placeholder")}
            value={invoiceId || ""}
            onChange={(e) => setInvoiceId(e.target.value)}
          />
          <InputGroupAddon>
            <IconSearch className="h-4 w-4 text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              onClick={handleSearch}
              disabled={loading || invoiceId?.trim() === ""}
            >
              {loading ? (
                <IconLoader className="h-4 w-4 animate-spin" />
              ) : (
                t("form.button.default")
              )}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>

      {/* Empty states */}
      {!sale && error && (
        <Empty className="max-w-md mx-auto text-center">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconFileX className="h-8 w-8 text-red-500" />
            </EmptyMedia>
            <EmptyTitle>{t("empty.not_found.title")}</EmptyTitle>
            <EmptyDescription>{error}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {!sale && !error && (
        <Empty className="max-w-md mx-auto text-center">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconFileSearch className="h-8 w-8 text-muted-foreground" />
            </EmptyMedia>
            <EmptyTitle>{t("empty.default.title")}</EmptyTitle>
            <EmptyDescription>
              {t("empty.default.description")}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {/* Sale details */}
      {sale && (
        <Card className="border">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold">
              {t("details.title")}{" "}
              <span className="text-muted-foreground numeric">#{sale.id}</span>
            </CardTitle>

            <CardDescription className="text-muted-foreground">
              {t("details.description")}
            </CardDescription>

            {/* Printable Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => printThermalTicket(sale.id, lang || "es")}
              >
                Imprimir recibo
              </Button>

              {/* <Button>Imprimir factura</Button>
              <Button>Cancelar Venta</Button>
              <Button>MArcar como devuelto</Button> */}
            </div>
          </CardHeader>

          <CardContent className="space-y-10">
            {/* General Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
              <div className="space-y-4">
                <p className="text-base font-semibold text-gray-900">
                  {t("details.sections.general.title")}
                </p>
                <InfoItem label={t("details.sections.general.status")}>
                  <StatusBadge status={sale.status} />
                </InfoItem>
                <InfoItem label={t("details.sections.general.refund")}>
                  {sale.is_refund
                    ? t("details.sections.general.refund_yes")
                    : t("details.sections.general.refund_no")}
                </InfoItem>
                <InfoItem label={t("details.sections.general.paid_at")}>
                  {new Date(sale.paid_at).toLocaleString()}
                </InfoItem>
                <InfoItem label={t("details.sections.general.payment_method")}>
                  {sale.payment_method}
                </InfoItem>
                <InfoItem label={t("details.sections.general.currency")}>
                  {sale.currency_code}
                </InfoItem>
                <InfoItem label={t("details.sections.general.amount")}>
                  ${sale.payment_amount.toLocaleString()}
                </InfoItem>
              </div>

              {/* Employee Info */}
              <div className="space-y-4">
                <p className="text-base font-semibold text-gray-900">
                  {t("details.sections.employee.title")}
                </p>
                <InfoItem label={t("details.sections.employee.employee")}>
                  {sale.employee?.full_name}
                </InfoItem>
                <InfoItem label={t("details.sections.employee.role")}>
                  {sale.employee?.role}
                </InfoItem>
                <InfoItem label={t("details.sections.employee.register")}>
                  {sale.cash_register?.name}
                </InfoItem>
                <InfoItem label={t("details.sections.employee.register_id")}>
                  {sale.cash_register?.id}
                </InfoItem>
              </div>
            </div>

            <Separator />

            {/* Totals */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
              <div className="space-y-4">
                <p className="text-base font-semibold text-gray-900">
                  {t("details.sections.totals.title")}
                </p>
                <InfoItem label={t("details.sections.totals.subtotal")}>
                  ${sale.subtotal.toLocaleString()}
                </InfoItem>
                <InfoItem label={t("details.sections.totals.discount_total")}>
                  ${sale.discount_total.toLocaleString()}
                </InfoItem>
                <InfoItem label={t("details.sections.totals.tax_total")}>
                  ${sale.tax_total.toLocaleString()}
                </InfoItem>
                <InfoItem label={t("details.sections.totals.grand_total")}>
                  ${sale.grand_total.toLocaleString()}
                </InfoItem>
              </div>

              {/* Additional Info */}
              <div className="space-y-4">
                <p className="text-base font-semibold text-gray-900">
                  {t("details.sections.additional.title")}
                </p>
                <InfoItem label={t("details.sections.additional.created_at")}>
                  {new Date(sale.created_at).toLocaleString()}
                </InfoItem>
                {sale.notes && (
                  <InfoItem label={t("details.sections.additional.notes")}>
                    <span className="italic text-muted-foreground">
                      {sale.notes}
                    </span>
                  </InfoItem>
                )}
              </div>
            </div>

            <Separator />

            {/* Items */}
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-gray-900">
                {t("details.sections.items.title")}
              </h3>
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        {t("details.sections.items.headers.product")}
                      </TableHead>
                      <TableHead>
                        {t("details.sections.items.headers.quantity")}
                      </TableHead>
                      <TableHead>
                        {t("details.sections.items.headers.price")}
                      </TableHead>
                      <TableHead>
                        {t("details.sections.items.headers.discount")}
                      </TableHead>
                      <TableHead>
                        {t("details.sections.items.headers.tax")}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sale.items.map((item: any) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>
                          ${item.unit_price.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          ${item.discount_amount.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          ${item.tax_amount.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/* Helper components */
function InfoItem({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <p className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}:</span>
      <span className="font-medium">{children}</span>
    </p>
  );
}

function StatusBadge({ status }: { status: string }) {
  const { t } = useTranslation("invoice-search", {
    keyPrefix: "invoiceSearch",
  });

  const colorMap: Record<string, string> = {
    paid: "bg-green-100 text-green-800",
    pending: "bg-yellow-100 text-yellow-800",
    failed: "bg-red-100 text-red-800",
  };

  const style = colorMap[status.toLowerCase()] || "bg-gray-100 text-gray-800";
  const label = t(`status.${status.toLowerCase()}`) || t("status.unknown");

  return <Badge className={style}>{label}</Badge>;
}
