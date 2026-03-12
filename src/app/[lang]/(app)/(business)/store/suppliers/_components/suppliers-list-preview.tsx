"use client";

import { Badge } from "@/components/ui/badge";
import GenericExpandableList from "@/components/pos/expandable-list";
import { maskDocumentId, maskEmail, maskPhone } from "@/lib/pos/customer-mask";
import { IconBuildingStore, IconMail, IconPhone } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

type SupplierPreview = {
  id: string;
  name: string;
  contact_name: string;
  phone: string;
  email: string;
  category: "snacks" | "beverages" | "packaging" | "bakery" | "frozen" | "supplies";
  city: "caracas" | "bogota" | "miami" | "mexicoCity" | "lima" | "buenosAires";
  payment_term_days: number | null;
  status: "active" | "inactive";
};

const suppliers: SupplierPreview[] = [
  {
    id: "sup-6",
    name: "Caribe Snacks Supply",
    contact_name: "Ana Beltrán",
    phone: "+58 424 771 9032",
    email: "comercial@caribesnacks.ve",
    category: "snacks",
    city: "caracas",
    payment_term_days: 30,
    status: "active",
  },
  {
    id: "sup-1",
    name: "Distribuidora Central",
    contact_name: "Luis Carvajal",
    phone: "+57 300 120 4490",
    email: "compras@distcentral.co",
    category: "beverages",
    city: "bogota",
    payment_term_days: 15,
    status: "active",
  },
  {
    id: "sup-3",
    name: "Nova Packaging Americas",
    contact_name: "Daniel Forero",
    phone: "+1 305 992 7701",
    email: "contacto@novapack.us",
    category: "packaging",
    city: "miami",
    payment_term_days: null,
    status: "active",
  },
  {
    id: "sup-2",
    name: "Norte Fresh Foods",
    contact_name: "María Ríos",
    phone: "+52 55 4421 1177",
    email: "ventas@nortefresh.mx",
    category: "bakery",
    city: "mexicoCity",
    payment_term_days: 30,
    status: "active",
  },

  {
    id: "sup-4",
    name: "Andes Cold Chain",
    contact_name: "Valentina Paredes",
    phone: "+51 997 443 210",
    email: "operaciones@andescold.pe",
    category: "frozen",
    city: "lima",
    payment_term_days: 21,
    status: "active",
  },
  {
    id: "sup-5",
    name: "Cono Sur Ingredients",
    contact_name: "Santiago Núñez",
    phone: "+54 11 5890 7784",
    email: "ventas@conosur.ar",
    category: "supplies",
    city: "buenosAires",
    payment_term_days: 45,
    status: "active",
  },
];

export function SuppliersListPreview() {
  const { t } = useTranslation("app-store-suppliers");

  const getCategoryLabel = (category: SupplierPreview["category"]) =>
    t(`preview.categories.${category}`);

  const getCityLabel = (city: SupplierPreview["city"]) => t(`preview.cities.${city}`);

  const getPaymentTermLabel = (days: number | null) =>
    days === null
      ? t("preview.paymentTerm.cash")
      : t("preview.paymentTerm.days", { count: days });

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
            label: t("preview.columns.contact"),
            render: (item) => item.contact_name,
          },
          {
            label: t("preview.columns.phone"),
            render: (item) => maskPhone(item.phone),
          },
          {
            label: t("preview.columns.category"),
            render: (item) => getCategoryLabel(item.category),
          },
        ]}
        statusBadge={(item) => (
          <Badge variant={item.status === "active" ? "default" : "secondary"}>
            {item.status === "active"
              ? t("preview.status.active")
              : t("preview.status.inactive")}
          </Badge>
        )}
        detailGroups={[
          {
            items: [
              {
                label: t("preview.details.id"),
                render: (item) => maskDocumentId(item.id),
              },
              { label: t("preview.details.supplier"), render: (item) => item.name },
              {
                label: t("preview.details.city"),
                render: (item) => getCityLabel(item.city),
              },
              {
                label: t("preview.details.paymentTerm"),
                render: (item) => getPaymentTermLabel(item.payment_term_days),
              },
            ],
          },
          {
            items: [
              {
                label: t("preview.details.phone"),
                render: (item) => (
                  <span className="inline-flex items-center gap-1">
                    <IconPhone className="size-3.5" />
                    {maskPhone(item.phone)}
                  </span>
                ),
              },
              {
                label: t("preview.details.email"),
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
