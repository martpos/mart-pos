"use client";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { IconSearch } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface StockFiltersProps {
  initialProductId?: string;
}

export function ProductFilters({ initialProductId = "" }: StockFiltersProps) {
  const router = useRouter();
  const [productId, setProductId] = useState(initialProductId);

  function applyFilters() {
    const params = new URLSearchParams();

    if (productId) params.set("productId", productId);
    router.push(`?${params.toString()}`);
  }

  function resetFilters() {
    setProductId("");
  }

  return (
    <div className="flex gap-4 items-end">
      <div className="flex w-full gap-4 items-end">
        <div className="flex w-full flex-col gap-2">
          <InputGroup>
            <InputGroupInput
              className="w-full shadow-none"
              placeholder="Name or ID product"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            />
            <InputGroupAddon>
              <IconSearch />
            </InputGroupAddon>
          </InputGroup>
        </div>
      </div>
      <div className="flex w-fit justify-end gap-2">
        <Button variant="secondary" onClick={resetFilters}>
          Limpiar
        </Button>
        <Button onClick={applyFilters}>Filtrar</Button>
      </div>
    </div>
  );
}
