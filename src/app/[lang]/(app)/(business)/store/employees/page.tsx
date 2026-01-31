"use client";

import { Badge } from "@/components/ui/badge";
import GenericExpandableList from "@/pos/components/expandable-list";
import { IconUserSquare } from "@tabler/icons-react";
import React from "react";

// Tu interfaz de empleado
export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  active: boolean;
  lastLogin: Date;
  createdAt: Date;
  avatar_url?: string;
}

const initialEmployees: Employee[] = [
  {
    id: "1",
    name: "Juan Pérez",
    email: "juan@tienda.com",
    phone: "+1 415 555 1023",
    role: "Admin",
    active: true,
    lastLogin: new Date(Date.now() - 1000 * 60 * 15),
    createdAt: new Date("2024-01-10"),
  },
  {
    id: "2",
    name: "María López",
    email: "maria@tienda.com",
    phone: "+1 415 555 8841",
    role: "Cashier",
    active: true,
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 5),
    createdAt: new Date("2024-02-18"),
  },
  {
    id: "3",
    name: "Carlos Gómez",
    email: "carlos@tienda.com",
    phone: "+1 415 555 3312",
    role: "Manager",
    active: false,
    lastLogin: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    createdAt: new Date("2023-11-02"),
  },
];

export default function EmployeesPage() {
  return (
    <div className="p-4 gap-4 flex h-full flex-col w-full">
      <GenericExpandableList<Employee>
        items={initialEmployees}
        identifier={(e) => e.id}
        mainInfo={{
          title: (e) => e.name,
          subtitle: (e) => e.email,
          mobileSubtitle: (e) => e.role,
          image: (e) => e.avatar_url,
          showImageContainer: false,
          fallbackIcon: <IconUserSquare className="text-muted-foreground/50" />,
        }}
        columns={[
          {
            label: "Rol",
            render: (e) => e.role,
          },
          {
            label: "Teléfono",
            render: (e) => e.phone,
          },
        ]}
        statusBadge={(e) => (
          <Badge variant={e.active ? "default" : "secondary"}>
            {e.active ? "Activo" : "Inactivo"}
          </Badge>
        )}
        detailGroups={[
          {
            items: [
              { label: "Email", render: (e) => e.email },
              {
                label: "Acceso",
                render: (e) =>
                  e.lastLogin.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
              },
            ],
          },
          {
            items: [
              {
                label: "Segundo Tel.",
                render: () => "-",
              },
              {
                label: "Requiere PIN",
                render: () => "Si",
              },
            ],
          },
          {
            items: [
              {
                label: "Última Conexión",
                render: (e) => e.lastLogin.toDateString(),
              },
              {
                label: "Fecha Ingreso",
                render: (e) => e.createdAt.toLocaleDateString(),
              },
            ],
          },
        ]}
      />
    </div>
  );
}
