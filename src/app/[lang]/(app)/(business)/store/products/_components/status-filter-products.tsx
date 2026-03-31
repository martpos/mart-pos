"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { useProductsStore } from "@/hooks/pos/use-products";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";
import {
  IconCircleOff,
  IconFilter,
  IconList,
  IconTrash,
} from "@tabler/icons-react";

const STATUS_OPTIONS = [
  {
    value: "all",
    labelKey: "filters.status.all",
    icon: IconList,
  },
  {
    value: "active",
    labelKey: "filters.status.active",
    icon: IconFilter,
  },
  {
    value: "inactive",
    labelKey: "filters.status.inactive",
    icon: IconCircleOff,
  },
  {
    value: "deleted",
    labelKey: "filters.status.deleted",
    icon: IconTrash,
  },
] as const;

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

  const currentOption =
    STATUS_OPTIONS.find((option) => option.value === status) ?? STATUS_OPTIONS[0];

  if (!mounted) {
    return <Skeleton className="h-10 w-full rounded-md" />;
  }

  return (
    <Select value={status} onValueChange={handleChange}>
      <SelectTrigger className="h-10! w-full">
        <div className="flex items-center gap-2 truncate">
          <currentOption.icon className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate">{t(currentOption.labelKey)}</span>
        </div>
      </SelectTrigger>
      <SelectContent>
        {STATUS_OPTIONS.map((option) => {
          const Icon = option.icon;

          return (
            <SelectItem key={option.value} value={option.value}>
              <div className="flex items-center gap-2">
                <Icon className="size-4 shrink-0 text-muted-foreground" />
                <span>{t(option.labelKey)}</span>
              </div>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
