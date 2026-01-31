"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProductsStore } from "@/pos/hooks/use-products";
import { Skeleton } from "@/components/ui/skeleton";

export function StatusFilter() {
  const { status, setStatus, fetchProducts } = useProductsStore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const handleChange = (value: string) => {
    setStatus(value);
    fetchProducts(true);
  };

  if (!mounted) {
    return <Skeleton className="h-10 w-full rounded-md" />;
  }

  return (
    <Select value={status} onValueChange={handleChange}>
      <SelectTrigger className="h-10! w-full">
        <SelectValue placeholder="Estado" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">Todos</SelectItem>
        <SelectItem value="active">Activos</SelectItem>
        <SelectItem value="inactive">Inactivos</SelectItem>
      </SelectContent>
    </Select>
  );
}
