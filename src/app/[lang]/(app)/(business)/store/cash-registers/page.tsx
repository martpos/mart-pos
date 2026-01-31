"use client";

import { Badge } from "@/components/ui/badge";
import GenericExpandableList from "@/pos/components/expandable-list";
import { IconLock, IconLockOpen } from "@tabler/icons-react";

interface CashRegister {
  id: string;
  name: string;
  status: "active" | "inactive" | "blocked";
  hasPin: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const initialRegisters: CashRegister[] = [
  {
    id: "1",
    name: "Caja Principal",
    status: "active",
    hasPin: true,
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date(Date.now() - 1000 * 60 * 30),
  },
  // ... resto de tus datos
];

export default function RegistersPage() {
  return (
    <div className="p-4 flex h-full flex-col w-full gap-4">
      <GenericExpandableList<CashRegister>
        items={initialRegisters}
        identifier={(item) => item.id}
        mainInfo={{
          title: (item) => item.name,
          subtitle: (item) =>
            `Actualizado: ${item.updatedAt.toLocaleTimeString()}`,
          mobileSubtitle: (item) => item.status,
          showImageContainer: false,
        }}
        columns={[
          {
            label: "Seguridad",
            render: (item) => (
              <div className="flex items-center gap-2">
                {item.hasPin ? (
                  <IconLock className="size-4!" />
                ) : (
                  <IconLockOpen className="size-4!" />
                )}
                <span className="text-xs">
                  {item.hasPin ? "PIN Activo" : "Sin PIN"}
                </span>
              </div>
            ),
          },
        ]}
        // Aquí definimos 3 grupos para que el grid sea de 3 columnas
        detailGroups={[
          {
            items: [
              { label: "Nombre de Caja", render: (item) => item.name },
              { label: "Estado del Sistema", render: (item) => item.status },
            ],
          },
          {
            items: [
              {
                label: "Requiere PIN",
                render: (item) => (item.hasPin ? "Sí" : "No"),
              },
              { label: "ID Registro", render: (item) => item.id },
            ],
          },
          {
            items: [
              {
                label: "Fecha de Alta",
                render: (item) => item.createdAt.toLocaleString(),
              },
              {
                label: "Última Sincronización",
                render: (item) => item.updatedAt.toLocaleString(),
              },
            ],
          },
        ]}
        statusBadge={(item) => (
          <Badge variant={item.status === "active" ? "outline" : "destructive"}>
            {item.status}
          </Badge>
        )}
      />
    </div>
  );
}
