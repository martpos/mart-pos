"use client";

import { Badge } from "@/components/ui/badge";
import GenericExpandableList from "@/pos/components/expandable-list";
import { IconCreditCard, IconCash, IconUserCircle } from "@tabler/icons-react";

// 1. Interface basada en tus campos
interface PaymentRecord {
  id: string;
  date: Date;
  employee: string;
  paymentMethod: "Efectivo" | "Tarjeta";
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: "Completado" | "Pendiente" | "Cancelado";
}

const paymentData: PaymentRecord[] = [
  {
    id: "PAY-101",
    date: new Date("2024-03-25"),
    employee: "Juan Pérez",
    paymentMethod: "Tarjeta",
    subtotal: 1200.0,
    discount: 50.0,
    tax: 184.0,
    total: 1334.0,
    status: "Completado",
  },
  {
    id: "PAY-102",
    date: new Date("2024-03-26"),
    employee: "Maria García",
    paymentMethod: "Efectivo",
    subtotal: 800.0,
    discount: 0,
    tax: 128.0,
    total: 928.0,
    status: "Pendiente",
  },
];

export default function PaymentsPage() {
  return (
    <div className="p-4 flex h-full flex-col w-full gap-4">
      <GenericExpandableList<PaymentRecord>
        items={paymentData}
        identifier={(item) => item.id}
        mainInfo={{
          title: (item) => item.employee,
          subtitle: (item) => `ID: ${item.id}`,
          mobileSubtitle: (item) => `Total: $${item.total.toLocaleString()}`,
          showImageContainer: false,
          fallbackIcon: (
            <IconUserCircle className="size-5 text-muted-foreground" />
          ),
        }}
        columns={[
          {
            label: "Método",
            render: (item) => (
              <div className="flex items-center gap-2">
                {item.paymentMethod === "Efectivo" ? (
                  <IconCash className="size-4!" />
                ) : (
                  <IconCreditCard className="size-4!" />
                )}
                <span>{item.paymentMethod}</span>
              </div>
            ),
          },
          {
            label: "Fecha",
            render: (item) => item.date.toLocaleDateString(),
          },
          {
            label: "Total Pago",
            render: (item) => (
              <span className="font-bold text-primary">
                $
                {item.total.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </span>
            ),
          },
        ]}
        detailGroups={[
          {
            items: [
              {
                label: "Subtotal",
                render: (item) => `$${item.subtotal.toFixed(2)}`,
              },
              {
                label: "Descuento Aplicado",
                render: (item) => (
                  <span className={item.discount > 0 ? "text-red-500" : ""}>
                    -${item.discount.toFixed(2)}
                  </span>
                ),
              },
              {
                label: "Impuestos (IVA)",
                render: (item) => `$${item.tax.toFixed(2)}`,
              },
            ],
          },
          {
            // Grupo 2: Detalles de Transacción
            items: [
              { label: "Empleado", render: (item) => item.employee },
              { label: "Referencia de Pago", render: (item) => item.id },
              { label: "Estado de Cuenta", render: (item) => item.status },
            ],
          },
        ]}
        statusBadge={(item) => {
          const variants: Record<
            string,
            "default" | "outline" | "destructive"
          > = {
            Completado: "outline",
            Pendiente: "default",
            Cancelado: "destructive",
          };
          return (
            <Badge variant={variants[item.status] || "default"}>
              {item.status}
            </Badge>
          );
        }}
      />
    </div>
  );
}
