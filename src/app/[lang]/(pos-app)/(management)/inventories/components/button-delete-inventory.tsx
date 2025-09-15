"use client";

import { Button } from "@/components/ui/button";
import React from "react";
import { deleteInventoryAction } from "../actions";
import { useRouter } from "next/navigation";

export function ButtonDeleteInventory({
  inventory_id,
}: {
  inventory_id: string;
}) {
  const router = useRouter();
  return (
    <Button
      onClick={async () => {
        await deleteInventoryAction(inventory_id);
        router.push("/inventories");
      }}
      size={"sm"}
      variant={"destructive"}
    >
      Delete Inventory
    </Button>
  );
}
