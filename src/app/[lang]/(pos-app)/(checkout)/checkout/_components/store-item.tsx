"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { IconBuildingStore } from "@tabler/icons-react";
import { IconChevronRight } from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "react-i18next";

export function StoreList({ stores }: { stores: any[] }) {
  const { t } = useTranslation("checkout");

  return (
    <ItemGroup className="space-y-3">
      {stores.map((store: any) => {
        const isActive = store.is_active;

        const StoreContent = (
          <>
            <ItemMedia variant="icon" className="rounded-md overflow-hidden">
              {store.image_url ? (
                <Image
                  src={store.image_url}
                  alt={store.name}
                  width={40}
                  height={40}
                  className="object-cover"
                />
              ) : (
                <IconBuildingStore className="w-6 h-6 text-muted-foreground" />
              )}
            </ItemMedia>

            <ItemContent>
              <ItemTitle className="flex items-center gap-2">
                {store.name}

                <Badge
                  variant={isActive ? "green" : "destructive"}
                  className="text-xs"
                >
                  {isActive ? t("storeList.active") : t("storeList.inactive")}
                </Badge>
              </ItemTitle>

              <ItemDescription className="text-muted-foreground text-sm">
                {store.address || t("storeList.noAddress")} •{" "}
                <span className="uppercase">{store.currency || "USD"}</span>
              </ItemDescription>
            </ItemContent>

            <ItemActions>
              {isActive ? (
                <IconChevronRight className="size-4 transition-all relative -left-1 group-hover:left-0 group-hover:size-5" />
              ) : (
                <Button size="sm" variant="outline" className="text-xs">
                  <Link href={`/stores/${store.id}`}>
                    {t("storeList.activateButton")}
                  </Link>
                </Button>
              )}
            </ItemActions>
          </>
        );

        return (
          <Item
            key={store.id}
            variant="muted"
            className={`group border border-input ${
              !isActive ? "opacity-90" : ""
            }`}
            asChild={isActive}
          >
            {isActive ? (
              <Link href={`/checkout/${store.id}`}>{StoreContent}</Link>
            ) : (
              <>{StoreContent}</>
            )}
          </Item>
        );
      })}
    </ItemGroup>
  );
}
