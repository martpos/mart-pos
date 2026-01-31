"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import GenericExpandableList from "@/pos/components/expandable-list";
import {
  IconPackage,
  IconTrendingUp,
  IconTrendingDown,
} from "@tabler/icons-react";

// 1. Definición de la Interface
interface InventoryAdjustment {
  id: string;
  date: Date;
  type: "addition" | "subtraction";
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number;
  reason: string;
  user: string;
}

// 2. Datos de ejemplo
const inventoryData: InventoryAdjustment[] = [
  {
    id: "ADJ-001",
    date: new Date("2024-03-20T10:30:00"),
    type: "addition",
    productId: "PROD-789",
    productName: "Coca Cola 600ml",
    quantity: 24,
    unitCost: 1.25,
    reason: "Entrada por devolución de proveedor",
    user: "Carlos Admin",
  },
  {
    id: "ADJ-002",
    date: new Date("2024-03-21T14:15:00"),
    type: "subtraction",
    productId: "PROD-456",
    productName: "Papas Fritas Natu",
    quantity: 5,
    unitCost: 0.85,
    reason: "Producto vencido / Merma",
    user: "Ana Supervisor",
  },
];

export default function InventoryAdjustmentsPage() {
  return (
    <div className="p-4 flex h-full flex-col w-full gap-4">
      <GenericExpandableList<InventoryAdjustment>
        items={inventoryData}
        identifier={(item) => item.id}
        mainInfo={{
          title: (item) => item.productName,
          subtitle: (item) => `ID: ${item.productId}`,
          mobileSubtitle: (item) => item.reason,
          showImageContainer: false,
          fallbackIcon: (
            <IconPackage className="size-5 text-muted-foreground" />
          ),
        }}
        columns={[
          {
            label: "Cantidad",
            render: (item) => (
              <div
                className={cn(
                  "font-bold",
                  item.type === "addition" ? "text-green-600" : "text-red-600",
                )}
              >
                {item.type === "addition" ? "+" : "-"}
                {item.quantity}
              </div>
            ),
          },
          {
            label: "Costo Unit.",
            render: (item) => `$${item.unitCost.toFixed(2)}`,
          },
          {
            label: "Fecha",
            render: (item) => item.date.toLocaleDateString(),
          },
        ]}
        detailGroups={[
          {
            // Grupo 1: Información del Movimiento
            items: [
              { label: "Motivo del Ajuste", render: (item) => item.reason },
              { label: "ID de Transacción", render: (item) => item.id },
            ],
          },
          {
            // Grupo 2: Análisis Financiero
            items: [
              {
                label: "Total Impacto",
                render: (item) =>
                  `$${(item.quantity * item.unitCost).toFixed(2)}`,
              },
              { label: "Registrado por", render: (item) => item.user },
            ],
          },
          {
            // Grupo 3: Auditoría
            items: [
              {
                label: "Hora exacta",
                render: (item) => item.date.toLocaleTimeString(),
              },
              { label: "SKU / Código", render: (item) => item.productId },
            ],
          },
        ]}
        statusBadge={(item) => (
          <Badge
            variant={item.type === "addition" ? "default" : "destructive"}
            className="capitalize"
          >
            {item.type === "addition" ? (
              <IconTrendingUp className="size-3 mr-1" />
            ) : (
              <IconTrendingDown className="size-3 mr-1" />
            )}
            {item.type === "addition" ? "Entrada" : "Salida"}
          </Badge>
        )}
      />
    </div>
  );
}
