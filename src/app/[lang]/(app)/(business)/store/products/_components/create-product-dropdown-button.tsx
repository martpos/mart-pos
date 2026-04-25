"use client";

import { Button } from "@/components/ui/button";
import {
  ButtonGroup,
  ButtonGroupSeparator,
} from "@/components/ui/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "react-i18next";
import {
  IconChevronDown,
  IconHierarchy,
  IconPackage,
  IconPackages,
  IconScale,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { PRODUCT_KIND_APPEARANCE } from "./product-kind-appearance";

interface CreateProductDropdownButtonProps {
  disabled?: boolean;
  onQuickCreate?: () => void;
  onCreateUnit?: () => void;
  onCreatePack?: () => void;
  onCreateBulk?: () => void;
  onCreateVariants?: () => void;
}

const CREATE_OPTIONS = [
  {
    key: "unit",
    icon: IconPackage,
    disabled: false,
    ...PRODUCT_KIND_APPEARANCE.unit,
  },
  {
    key: "pack",
    icon: IconPackages,
    disabled: false,
    ...PRODUCT_KIND_APPEARANCE.pack,
  },
  {
    key: "bulk",
    icon: IconScale,
    disabled: false,
    ...PRODUCT_KIND_APPEARANCE.bulk,
  },
  {
    key: "variants",
    icon: IconHierarchy,
    disabled: false,
    ...PRODUCT_KIND_APPEARANCE.variants,
  },
] as const;

export function CreateProductDropdownButton({
  disabled,
  onQuickCreate,
  onCreateUnit,
  onCreatePack,
  onCreateBulk,
  onCreateVariants,
}: CreateProductDropdownButtonProps) {
  const { t } = useTranslation("app-business-nav");

  const actionByKey = {
    unit: onCreateUnit,
    pack: onCreatePack,
    bulk: onCreateBulk,
    variants: onCreateVariants,
  } as const;

  return (
    <ButtonGroup aria-label={t("productCreateMenu.dropdownAriaLabel")}>
      <Button
        variant="default"
        size={"lg"}
        className="px-4"
        disabled={disabled}
        onClick={onQuickCreate}
      >
        {t("productCreateMenu.quickCreate")}
      </Button>
      <ButtonGroupSeparator />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="default"
            size={"icon-lg"}
            className="rounded-l-none border-l border-border"
            aria-label={t("productCreateMenu.dropdownAriaLabel")}
            disabled={disabled}
          >
            <IconChevronDown className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuLabel className="text-xs text-muted-foreground">
            {t("productCreateMenu.menuLabel")}
          </DropdownMenuLabel>
          <DropdownMenuGroup>
            {CREATE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const handleClick = actionByKey[option.key];
              return (
                <DropdownMenuItem
                  key={option.key}
                  onClick={handleClick}
                  disabled={option.disabled}
                  className={cn(
                    option.disabled
                      ? "data-disabled:pointer-events-auto cursor-not-allowed opacity-60"
                      : "cursor-pointer",
                  )}
                >
                  <div className="flex items-start gap-2">
                    <div
                      className={cn(
                        "w-10 h-10 flex items-center justify-center rounded-md",
                        option.iconBgClass,
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", option.iconColorClass)} />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {t(`productCreateMenu.options.${option.key}.title`)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {t(
                          `productCreateMenu.options.${option.key}.description`,
                        )}
                      </span>
                    </div>
                  </div>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  );
}
