"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProductsStore } from "@/hooks/pos/use-products";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";

export function StatusFilter() {
  const { t } = useTranslation("app-store-products");
  const { status, setStatus } = useProductsStore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const handleChange = (value: string) => {
    setStatus(value);
  };
  if (!mounted) {
    return <Skeleton className="h-10 w-full rounded-md" />;
  }

  return (
    <Select value={status} onValueChange={handleChange}>
      <SelectTrigger className="h-10! w-full">
        <SelectValue placeholder={t("filters.status.placeholder")} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{t("filters.status.all")}</SelectItem>
        <SelectItem value="active">{t("filters.status.active")}</SelectItem>
        <SelectItem value="inactive">{t("filters.status.inactive")}</SelectItem>
      </SelectContent>
    </Select>
  );
}
