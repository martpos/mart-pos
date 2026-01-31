"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import POSNav from "@/pos/components/pos-nav";
import POSHeader from "@pos/components/pos-header";
import { IconSearch } from "@tabler/icons-react";
import DatePickerRange from "./date-picker-range";

export function HeaderNavStock() {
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
            id: "product-search",
            type: "slot",
            region: "left",
            order: 2,
            grow: true,
            component: <DatePickerRange />,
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
