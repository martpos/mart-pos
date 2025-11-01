"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

export const columns: ColumnDef<any>[] = [
  {
    accessorKey: "created",
    header: "Fecha",
    cell: ({ row }) => {
      const created = row.original.created;
      const date =
        typeof created === "number"
          ? new Date(created * 1000)
          : new Date(created);
      return format(date, "PPP");
    },
  },
  {
    accessorKey: "amount_paid",
    header: "Monto",
    cell: ({ row }) => {
      const amount = row.original.amount_paid;
      const currency = row.original.currency.toUpperCase();
      return `$${amount} ${currency}`;
    },
  },
  {
    accessorKey: "status",
    header: "Estado",
    cell: ({ row }) => {
      const status = row.original.status;

      return (
        <Badge
          variant={
            status === "paid"
              ? "green"
              : status === "open"
                ? "secondary"
                : "destructive"
          }
          className="capitalize"
        >
          {status}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    header: "Acciones",
    cell: ({ row }) => {
      const invoice = row.original;
      return (
        <div className="flex gap-2">
          {invoice.hosted_invoice_url && (
            <Button asChild variant="link" className="px-0 text-blue-600">
              <a href={invoice.hosted_invoice_url} target="_blank">
                Ver factura
              </a>
            </Button>
          )}
          {invoice.invoice_pdf && (
            <Button
              asChild
              variant="link"
              className="px-0 text-muted-foreground"
            >
              <a href={invoice.invoice_pdf} target="_blank">
                Descargar PDF
              </a>
            </Button>
          )}
        </div>
      );
    },
  },
];
