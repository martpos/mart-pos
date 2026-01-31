/* eslint-disable react-hooks/rules-of-hooks */

"use client";
import { ColumnDef } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";

export type StockMovement = {
  id: string;
  date: string;
  type: string;
  quantity: number;
  unit_cost: number | null;
  reason: string | null;
  product_id: string;
  created_by: string;
};

export const TABLE_COLUMNS_STOCK: ColumnDef<StockMovement>[] = [
  {
    accessorKey: "date",
    header: () => {
      const { t } = useTranslation("store-stock-history", {
        keyPrefix: "columns",
      });
      return t("date");
    },
    cell: ({ getValue }) =>
      new Date(getValue<string>()).toLocaleString("es-ES"),
  },
  {
    accessorKey: "type",
    header: () => {
      const { t } = useTranslation("store-stock-history", {
        keyPrefix: "columns",
      });
      return t("type");
    },
    cell: ({ getValue }) => {
      const { t } = useTranslation("store-stock-history", {
        keyPrefix: "columns",
      });

      const v = getValue<string>();
      const color =
        v === "in"
          ? "text-green-600"
          : v === "out"
            ? "text-red-600"
            : "text-yellow-600";

      const label =
        v === "in"
          ? t("type_in")
          : v === "out"
            ? t("type_out")
            : t("type_adjust");

      return <span className={color}>{label}</span>;
    },
  },
  {
    accessorKey: "product_id",
    header: () => {
      const { t } = useTranslation("store-stock-history", {
        keyPrefix: "columns",
      });
      return t("product_id");
    },
  },
  {
    accessorKey: "quantity",
    header: () => {
      const { t } = useTranslation("store-stock-history", {
        keyPrefix: "columns",
      });
      return t("quantity");
    },
    cell: ({ getValue }) => Number(getValue()).toLocaleString(),
  },
  {
    accessorKey: "unit_cost",
    header: () => {
      const { t } = useTranslation("store-stock-history", {
        keyPrefix: "columns",
      });
      return t("unit_cost");
    },
    cell: ({ getValue }) => {
      const { t } = useTranslation("store-stock-history", {
        keyPrefix: "columns",
      });

      const value = getValue();
      return value ? `$${Number(value).toFixed(2)}` : t("no_unit_cost");
    },
  },
  {
    accessorKey: "reason",
    header: () => {
      const { t } = useTranslation("store-stock-history", {
        keyPrefix: "columns",
      });
      return t("reason");
    },
    cell: ({ getValue }) => {
      const { t } = useTranslation("store-stock-history", {
        keyPrefix: "columns",
      });

      return getValue() || t("no_reason");
    },
  },
];
