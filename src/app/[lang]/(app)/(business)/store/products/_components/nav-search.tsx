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
import { useTranslation } from "react-i18next";

export function NavSearch() {
  const { t } = useTranslation("app-store-products");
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
      <InputGroupAddon align="inline-start">
        <IconSearch className="size-4 opacity-60" />
      </InputGroupAddon>
      <InputGroupInput
        placeholder={t("search.placeholder")}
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
        ) : null}
      </InputGroupAddon>
    </InputGroup>
  );
}
