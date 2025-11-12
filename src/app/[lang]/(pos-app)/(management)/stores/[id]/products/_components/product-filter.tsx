"use client";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  IconSearch,
  IconBarcode,
  IconId,
  IconFilter,
} from "@tabler/icons-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

interface ProductFiltersProps {
  initialValues?: {
    productId?: string;
    search?: string;
    sku?: string;
    status?: string;
    limit?: number;
    page?: number;
  };
}

export function ProductFilters({ initialValues }: ProductFiltersProps) {
  const { t } = useTranslation("store-products");
  const router = useRouter();
  const params = useSearchParams();

  const [search, setSearch] = useState(
    initialValues?.search ?? params.get("search") ?? ""
  );
  const [productId, setProductId] = useState(
    initialValues?.productId ?? params.get("productId") ?? ""
  );
  const [sku, setSku] = useState(initialValues?.sku ?? params.get("sku") ?? "");
  const [status, setStatus] = useState(
    initialValues?.status ?? params.get("status") ?? ""
  );
  const [limit, setLimit] = useState(
    Number(initialValues?.limit ?? params.get("limit") ?? 20)
  );
  const [page, setPage] = useState(
    Number(initialValues?.page ?? params.get("page") ?? 1)
  );

  useEffect(() => {
    // 🔄 Sincroniza cambios del URL si se actualizan desde fuera
    setSearch(params.get("search") ?? "");
    setProductId(params.get("productId") ?? "");
    setSku(params.get("sku") ?? "");
    setStatus(params.get("status") ?? "");
  }, [params]);

  function applyFilters() {
    const query = new URLSearchParams();

    if (search) query.set("search", search);
    if (productId) query.set("productId", productId);
    if (sku) query.set("sku", sku);
    if (status) query.set("status", status === "all" ? "" : status);
    if (limit) query.set("limit", String(limit));
    if (page) query.set("page", String(page));

    router.push(`?${query.toString()}`);
  }

  function resetFilters() {
    setSearch("");
    setProductId("");
    setSku("");
    setStatus("");
    setLimit(20);
    setPage(1);
    router.push("?");
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
      {/* 🔍 Buscar producto */}
      <div className="md:col-span-2 flex flex-col gap-1">
        <label className="text-xs font-medium text-muted-foreground">
          {t("filters.search_label")}
        </label>
        <InputGroup>
          <InputGroupAddon>
            <IconSearch className="w-4 h-4" />
          </InputGroupAddon>
          <InputGroupInput
            placeholder={t("filters.search_placeholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </InputGroup>
      </div>

      {/* 🆔 ID exacto */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-muted-foreground">
          {t("filters.id_label")}
        </label>
        <InputGroup>
          <InputGroupAddon>
            <IconId className="w-4 h-4" />
          </InputGroupAddon>
          <InputGroupInput
            placeholder={t("filters.id_placeholder")}
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
          />
        </InputGroup>
      </div>

      {/* 🏷️ SKU */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-muted-foreground">
          {t("filters.sku_label")}
        </label>
        <InputGroup>
          <InputGroupAddon>
            <IconBarcode className="w-4 h-4" />
          </InputGroupAddon>
          <InputGroupInput
            placeholder={t("filters.sku_placeholder")}
            value={sku}
            onChange={(e) => setSku(e.target.value)}
          />
        </InputGroup>
      </div>

      {/* ⚙️ Estado */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-muted-foreground">
          {t("filters.status_label")}
        </label>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger>
            <SelectValue placeholder={t("filters.status_all")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("filters.status_all")}</SelectItem>
            <SelectItem value="active">{t("filters.status_active")}</SelectItem>
            <SelectItem value="inactive">
              {t("filters.status_inactive")}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 🎛️ Botones */}
      <div className="flex gap-2 justify-end md:justify-start">
        <Button variant="secondary" size="sm" onClick={resetFilters}>
          {t("filters.clear")}
        </Button>
        <Button size="sm" onClick={applyFilters}>
          <IconFilter className="w-4 h-4 mr-1" />
          {t("filters.apply")}
        </Button>
      </div>
    </div>
  );
}
