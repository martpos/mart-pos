"use client";

import * as React from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { IconSearch, IconX } from "@tabler/icons-react";
import { useProductsStore } from "@/hooks/pos/use-products";
import { useDebounce } from "use-debounce";

export function NavSearch() {
  const { search, setSearch, searchProducts } = useProductsStore();
  const [value, setValue] = React.useState(search);

  const [debouncedValue] = useDebounce(value, 400);

  React.useEffect(() => {
    const trimmedValue = debouncedValue.trim();
    if (trimmedValue !== search) {
      setSearch(trimmedValue);
      searchProducts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedValue, setSearch, search]);

  return (
    <InputGroup className="h-10 w-full">
      <InputGroupInput
        placeholder="Buscar por nombre, SKU o código..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <InputGroupAddon align="inline-end">
        {value ? (
          <IconX
            className="size-4 opacity-60 cursor-pointer hover:text-destructive"
            onClick={() => {
              setValue("");
              setSearch("");
              searchProducts();
            }}
          />
        ) : (
          <IconSearch className="size-4 opacity-60" />
        )}
      </InputGroupAddon>
    </InputGroup>
  );
}
