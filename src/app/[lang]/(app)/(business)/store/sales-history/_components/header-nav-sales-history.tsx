"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import POSNav from "@/pos/components/pos-nav";
import POSHeader from "@pos/components/pos-header";
import { IconSearch } from "@tabler/icons-react";
import DatePickerRangeSalesHistory from "./date-picker-range";

export function HeaderNavSalesHistory() {
  return (
    <div className="sticky top-0 z-30">
      <POSHeader
        buttons={[
          {
            title: "Create Product",
            icon: "IconPlus",
            isPrimary: true,
            separatorBefore: true,
          },
          {
            title: "Go to sell",
            icon: "IconShoppingCart",
          },
        ]}
      />

      <POSNav
        items={[
          {
            id: "product-search",
            type: "slot",
            region: "left",
            order: 1,
            grow: true,
            component: (
              <InputGroup className="h-10">
                <InputGroupInput placeholder="Search products..." />
                <InputGroupAddon align="inline-end">
                  <IconSearch className="size-4 opacity-60" />
                </InputGroupAddon>
              </InputGroup>
            ),
          },
          {
            id: "product-search-type",
            type: "select",
            region: "left",
            order: 2,
            defaultValue: "default_search",
            options: [
              { value: "product_id", label: "Product ID" },
              { value: "employee_id", label: "Employee ID" },
              { value: "default_search", label: "Default Search" },
            ],
          },
          {
            id: "product-search",
            type: "slot",
            region: "left",
            order: 3,
            grow: true,
            component: <DatePickerRangeSalesHistory />,
          },
          {
            id: "filter-type",
            type: "select",
            region: "right",
            order: 4,
            defaultValue: "all",
            options: [
              { value: "all", label: "All" },
              { value: "entry", label: "Entry" },
              { value: "exit", label: "Exit" },
              { value: "adjustment", label: "Adjustment" },
            ],
          },
        ]}
      />
    </div>
  );
}
