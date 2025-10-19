"use client";

import { createClient } from "@/lib/supabase/client";
import { useState } from "react";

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

import { FileX, Loader2, Search } from "lucide-react";

export default function Page() {
  const [invoiceId, setInvoiceId] = useQueryState("invoiceId");
  const [sale, setSale] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch() {
    if (!invoiceId?.trim()) {
      setError("Por favor, introduce un ID de factura válido.");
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
        setError("No se encontró ninguna factura con ese ID.");
        setSale(null);
      } else {
        setSale(data);
      }
    } catch (err: any) {
      setError(`Ocurrió un error al buscar la factura., ${err.message}`);
      setSale(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-6 py-16 space-y-10">
      {/* === Header === */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">
          Búsqueda de Facturas
        </h1>
        <p className="text-muted-foreground text-base">
          Ingresa el ID de una factura para ver todos sus detalles.
        </p>
      </div>

      {/* === InputGroup (Search Field) === */}
      <div className="flex justify-center">
        <InputGroup className="w-full sm:max-w-md">
          <InputGroupInput
            placeholder="ID de factura (UUID)"
            value={invoiceId || ""}
            onChange={(e) => setInvoiceId(e.target.value)}
          />
          <InputGroupAddon>
            <Search className="h-4 w-4 text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              onClick={handleSearch}
              disabled={loading || invoiceId?.trim() === ""}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Buscar"
              )}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>

      {/* === Empty/Error State === */}
      {!sale && error && (
        <Empty className="max-w-md mx-auto text-center">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileX className="h-8 w-8 text-red-500" />
            </EmptyMedia>
            <EmptyTitle>Factura no encontrada</EmptyTitle>
            <EmptyDescription>{error}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {!sale && !error && (
        <Empty className="max-w-md mx-auto text-center">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconSearch className="h-8 w-8 text-muted-foreground" />
            </EmptyMedia>
            <EmptyTitle>Busca una factura</EmptyTitle>
            <EmptyDescription>
              Ingresa un ID de factura válido para consultar los detalles de la
              venta, productos, método de pago y más.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {sale && (
        <Card className="border">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold">
              Detalles de la factura{" "}
              <span className="text-muted-foreground numeric">#{sale.id}</span>
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Información detallada del pago, empleado y artículos vendidos en
              esta transacción.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-10">
            {/* === Info Section === */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
              {/* === Información general === */}
              <div className="space-y-4">
                <p className="text-base font-semibold text-gray-900">
                  Información general
                </p>
                <InfoItem label="Estado">
                  <StatusBadge status={sale.status} />
                </InfoItem>
                <InfoItem label="¿Reembolso?">
                  {sale.is_refund ? "Sí" : "No"}
                </InfoItem>
                <InfoItem label="Fecha de pago">
                  {new Date(sale.paid_at).toLocaleString()}
                </InfoItem>
                <InfoItem label="Método de pago">
                  {sale.payment_method}
                </InfoItem>
                <InfoItem label="Moneda">{sale.currency_code}</InfoItem>
                <InfoItem label="Monto pagado">
                  ${sale.payment_amount.toFixed(2)}
                </InfoItem>
              </div>

              {/* === Empleado y caja === */}
              <div className="space-y-4">
                <p className="text-base font-semibold text-gray-900">
                  Empleado y Caja
                </p>
                <InfoItem label="Empleado">{sale.employee?.full_name}</InfoItem>
                <InfoItem label="Rol">{sale.employee?.role}</InfoItem>
                <InfoItem label="Caja">{sale.cash_register?.name}</InfoItem>
                <InfoItem label="ID Caja">{sale.cash_register?.id}</InfoItem>
              </div>
            </div>

            {/* === Sección Totales === */}
            <Separator />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
              <div className="space-y-4">
                <p className="text-base font-semibold text-gray-900">Totales</p>
                <InfoItem label="Subtotal">
                  ${sale.subtotal.toFixed(2)}
                </InfoItem>
                <InfoItem label="Descuento total">
                  ${sale.discount_total.toFixed(2)}
                </InfoItem>
                <InfoItem label="Impuestos">
                  ${sale.tax_total.toFixed(2)}
                </InfoItem>
                <InfoItem label="Total final">
                  ${sale.grand_total.toFixed(2)}
                </InfoItem>
              </div>

              {/* === Info adicional === */}
              <div className="space-y-4">
                <p className="text-base font-semibold text-gray-900">
                  Información adicional
                </p>
                <InfoItem label="Fecha de creación">
                  {new Date(sale.created_at).toLocaleString()}
                </InfoItem>
                <InfoItem label="ID de tienda">{sale.store_id}</InfoItem>
                <InfoItem label="ID de negocio">{sale.business_id}</InfoItem>
                {sale.notes && (
                  <InfoItem label="Notas">
                    <span className="italic text-muted-foreground">
                      {sale.notes}
                    </span>
                  </InfoItem>
                )}
              </div>
            </div>

            {/* === Divider === */}
            <Separator />

            {/* === Items Table === */}
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-gray-900">
                Artículos vendidos
              </h3>
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead>Cantidad</TableHead>
                      <TableHead>Precio</TableHead>
                      <TableHead>Descuento</TableHead>
                      <TableHead>Impuesto</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sale.items.map((item: any) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>${item.unit_price.toFixed(2)}</TableCell>
                        <TableCell>
                          ${item.discount_amount.toFixed(2)}
                        </TableCell>
                        <TableCell>${item.tax_amount.toFixed(2)}</TableCell>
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

export function InfoItem({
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

// StatusBadge.tsx
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { IconSearch } from "@tabler/icons-react";
import { useQueryState } from "nuqs";

export function StatusBadge({ status }: { status: string }) {
  const colorMap: Record<string, string> = {
    paid: "bg-green-100 text-green-800",
    pending: "bg-yellow-100 text-yellow-800",
    failed: "bg-red-100 text-red-800",
  };

  const style = colorMap[status.toLowerCase()] || "bg-gray-100 text-gray-800";

  return <Badge className={style}>{status}</Badge>;
}
