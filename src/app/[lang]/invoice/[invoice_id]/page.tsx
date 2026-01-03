import { Badge } from "@/components/ui/badge";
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
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createServer } from "@/lib/supabase/server";
import { IconFileX, IconReceipt } from "@tabler/icons-react";
import dynamic from "next/dynamic";
import initTranslations from "@/i18n";
import Link from "next/link";
import { Icons } from "@/components/icons";
import { LanguageChanger } from "@/components/language-changer";

const ClientPrintButton = dynamic(
  () => import("./print-button").then((m) => m.ClientPrintButton),
  {}
);

interface PageProps {
  params: Promise<{ lang: string; invoice_id: string }>;
}

export default async function InvoicePage({ params }: PageProps) {
  const { lang, invoice_id } = await params;
  const { t } = await initTranslations(lang, ["invoice"]);

  const supabase = await createServer();

  const { data, error } = await supabase.rpc("print_sale_receipt", {
    p_sale_id: invoice_id,
    p_format: "ticket",
  });

  if (error) {
    return (
      <Empty className="max-w-md mx-auto text-center py-24">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconFileX className="h-8 w-8 text-red-500" />
          </EmptyMedia>
          <EmptyTitle>{t("billing-invoice:error.title")}</EmptyTitle>
          <EmptyDescription>
            {error.message || t("billing-invoice:error.description")}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  if (!data) {
    return (
      <Empty className="max-w-md mx-auto text-center py-24">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconReceipt className="h-8 w-8 text-muted-foreground" />
          </EmptyMedia>
          <EmptyTitle>{t("billing-invoice:error.not_found_title")}</EmptyTitle>
          <EmptyDescription>
            {t("billing-invoice:error.not_found_description")}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const { sale, store, employee, items } = data;

  return (
    <div className="w-full max-w-4xl mx-auto px-6 py-16 space-y-10">
      <header className="w-full border-b bg-background/60 backdrop-blur-lg">
        <div className="max-w-4xl mx-auto py-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {/* IZQUIERDA: LOGO */}
          <div className="flex items-center gap-4">
            <Link
              href="/"
              title="brand-logo"
              className="flex items-center gap-2 hover:opacity-90 transition"
            >
              <Icons.logo className="h-[35px] w-auto" />
              <Icons.logotipo className="h-[20px] w-auto" />
            </Link>

            <Separator orientation="vertical" className="hidden md:flex h-6" />
          </div>

          {/* DERECHA: IDIOMA + IMPRESIÓN */}
          <div className="flex items-center gap-3">
            <LanguageChanger />

            <ClientPrintButton data={data} />
          </div>
        </div>
      </header>

      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight">
          {t("billing-invoice:header.title", { id: sale.id })}
        </h1>
      </div>

      <Card className="border">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">
            {t("billing-invoice:details.title")}
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            {t("billing-invoice:details.description")}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            <div className="space-y-3">
              <InfoItem label={t("billing-invoice:details.status")}>
                <StatusBadge status={sale.status} t={t} />
              </InfoItem>
              <InfoItem label={t("billing-invoice:details.date")}>
                {new Date(sale.date).toLocaleString(lang)}
              </InfoItem>
              <InfoItem label={t("billing-invoice:details.payment_method")}>
                {sale.payment_method}
              </InfoItem>
              <InfoItem label={t("billing-invoice:details.total_paid")}>
                ${Number(sale.payment_amount).toLocaleString()} {sale.currency}
              </InfoItem>
            </div>

            <div className="space-y-3">
              <InfoItem label={t("billing-invoice:details.employee")}>
                {employee?.name || "—"}
              </InfoItem>
              <InfoItem label={t("billing-invoice:details.store")}>
                {store?.name}
              </InfoItem>
              {store?.phone && (
                <InfoItem label={t("billing-invoice:details.phone")}>
                  {store.phone}
                </InfoItem>
              )}
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            <div className="space-y-3">
              <InfoItem label={t("billing-invoice:details.subtotal")}>
                ${Number(sale.subtotal).toLocaleString()}
              </InfoItem>
              <InfoItem label={t("billing-invoice:details.discount")}>
                ${Number(sale.discount_total).toLocaleString()}
              </InfoItem>
              <InfoItem label={t("billing-invoice:details.tax")}>
                ${Number(sale.tax_total).toLocaleString()}
              </InfoItem>
              <InfoItem label={t("billing-invoice:details.grand_total")}>
                ${Number(sale.grand_total).toLocaleString()}
              </InfoItem>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <h3 className="text-base font-semibold">
              {t("billing-invoice:details.items_sold")}{" "}
              {items.length > 0 ? `(${items.length})` : ""}
            </h3>
            <div className="rounded-lg border-none overflow-hidden">
              <Table className="border-none">
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      {t("billing-invoice:details.product")}
                    </TableHead>
                    <TableHead>
                      {t("billing-invoice:details.quantity")}
                    </TableHead>
                    <TableHead>{t("billing-invoice:details.price")}</TableHead>
                    <TableHead>{t("billing-invoice:details.total")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item: any, idx: number) => (
                    <TableRow key={idx}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell>
                        ${Number(item.unit_price).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        ${Number(item.total).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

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

function StatusBadge({
  status,
  t,
}: {
  status: string;
  t: (key: string) => string;
}) {
  const colorMap: Record<string, string> = {
    completed: "bg-green-100 text-green-800",
    draft: "bg-yellow-100 text-yellow-800",
    canceled: "bg-red-100 text-red-800",
  };
  const color = colorMap[status?.toLowerCase()] || "bg-gray-100 text-gray-800";
  const label = t(`billing-invoice:status.${status?.toLowerCase()}`) || status;
  return <Badge className={color}>{label}</Badge>;
}
