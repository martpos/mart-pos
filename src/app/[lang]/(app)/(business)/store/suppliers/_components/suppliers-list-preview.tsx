"use client";

import { Badge } from "@/components/ui/badge";
import GenericExpandableList from "@/components/pos/expandable-list";
import { maskDocumentId, maskEmail, maskPhone } from "@/lib/pos/customer-mask";
import { IconBuildingStore, IconMail, IconPhone } from "@tabler/icons-react";

type SupplierPreview = {
  id: string;
  name: string;
  contact_name: string;
  phone: string;
  email: string;
  category: string;
  city: string;
  payment_term: string;
  status: "active" | "inactive";
};

const suppliers: SupplierPreview[] = [
  {
    id: "sup-1",
    name: "Distribuidora Central",
    contact_name: "Luis Carvajal",
    phone: "+57 300 120 4490",
    email: "compras@distcentral.co",
    category: "Bebidas",
    city: "Bogotá, Colombia",
    payment_term: "15 días",
    status: "active",
  },
  {
    id: "sup-2",
    name: "Norte Fresh Foods",
    contact_name: "María Ríos",
    phone: "+52 55 4421 1177",
    email: "ventas@nortefresh.mx",
    category: "Panadería",
    city: "Ciudad de México, México",
    payment_term: "30 días",
    status: "active",
  },
  {
    id: "sup-3",
    name: "Nova Packaging Americas",
    contact_name: "Daniel Forero",
    phone: "+1 305 992 7701",
    email: "contacto@novapack.us",
    category: "Empaques",
    city: "Miami, Estados Unidos",
    payment_term: "Contado",
    status: "inactive",
  },
  {
    id: "sup-4",
    name: "Andes Cold Chain",
    contact_name: "Valentina Paredes",
    phone: "+51 997 443 210",
    email: "operaciones@andescold.pe",
    category: "Congelados",
    city: "Lima, Perú",
    payment_term: "21 días",
    status: "active",
  },
  {
    id: "sup-5",
    name: "Cono Sur Ingredients",
    contact_name: "Santiago Núñez",
    phone: "+54 11 5890 7784",
    email: "ventas@conosur.ar",
    category: "Insumos",
    city: "Buenos Aires, Argentina",
    payment_term: "45 días",
    status: "active",
  },
  {
    id: "sup-6",
    name: "Caribe Snacks Supply",
    contact_name: "Ana Beltrán",
    phone: "+58 424 771 9032",
    email: "comercial@caribesnacks.ve",
    category: "Snacks",
    city: "Caracas, Venezuela",
    payment_term: "30 días",
    status: "active",
  },
];

export function SuppliersListPreview() {
  return (
    <div className="p-4">
      <GenericExpandableList<SupplierPreview>
        items={suppliers}
        identifier={(item) => item.id}
        mainInfo={{
          title: (item) => item.name,
          subtitle: (item) => item.contact_name,
          mobileSubtitle: (item) => item.phone,
          showImageContainer: false,
          fallbackIcon: (
            <IconBuildingStore className="size-4 text-muted-foreground" />
          ),
        }}
        columns={[
          {
            label: "Contacto",
            render: (item) => item.contact_name,
          },
          {
            label: "Teléfono",
            render: (item) => maskPhone(item.phone),
          },
          {
            label: "Categoría",
            render: (item) => item.category,
          },
        ]}
        statusBadge={(item) => (
          <Badge variant={item.status === "active" ? "default" : "secondary"}>
            {item.status === "active" ? "Activo" : "Inactivo"}
          </Badge>
        )}
        detailGroups={[
          {
            items: [
              {
                label: "ID",
                render: (item) => maskDocumentId(item.id),
              },
              { label: "Proveedor", render: (item) => item.name },
              { label: "Ciudad", render: (item) => item.city },
              { label: "Condición", render: (item) => item.payment_term },
            ],
          },
          {
            items: [
              {
                label: "Teléfono",
                render: (item) => (
                  <span className="inline-flex items-center gap-1">
                    <IconPhone className="size-3.5" />
                    {maskPhone(item.phone)}
                  </span>
                ),
              },
              {
                label: "Email",
                render: (item) => (
                  <span className="inline-flex items-center gap-1">
                    <IconMail className="size-3.5" />
                    {maskEmail(item.email)}
                  </span>
                ),
              },
            ],
          },
        ]}
      />
    </div>
  );
}
