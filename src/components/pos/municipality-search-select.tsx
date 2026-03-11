"use client";

import type { FeMunicipality } from "@/actions/fiscal/get-catalogs";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { IconCheck, IconSelector, IconX } from "@tabler/icons-react";
import { useMemo, useState } from "react";

type MunicipalitySearchSelectProps = {
  value: string;
  search: string;
  selectedLabel?: string | null;
  options: FeMunicipality[];
  isLoading?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyLabel?: string;
  onSearchChange: (value: string) => void;
  onValueChange: (id: string, label: string) => void;
  onClear?: () => void;
};

export function MunicipalitySearchSelect({
  value,
  search,
  selectedLabel,
  options,
  isLoading = false,
  placeholder = "Selecciona o busca municipio",
  searchPlaceholder = "Buscar municipio...",
  emptyLabel = "No se encontraron municipios.",
  onSearchChange,
  onValueChange,
  onClear,
}: MunicipalitySearchSelectProps) {
  const [open, setOpen] = useState(false);

  const buttonText = useMemo(() => {
    if (search.trim()) return search;
    if (selectedLabel?.trim()) return selectedLabel;
    return "";
  }, [search, selectedLabel]);

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen && !search.trim()) {
          onSearchChange("");
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="h-10 w-full justify-between px-3 font-normal shadow-none"
        >
          <span
            className={cn(
              "truncate text-left",
              buttonText ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {buttonText || placeholder}
          </span>
          <IconSelector className="size-4 shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) p-0"
      >
        <Command shouldFilter={false}>
          <div className="relative">
            <CommandInput
              placeholder={searchPlaceholder}
              value={search}
              onValueChange={onSearchChange}
              className="pr-8"
            />
            {(search || value) && onClear ? (
              <button
                type="button"
                onClick={onClear}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Limpiar municipio"
              >
                <IconX className="size-4" />
              </button>
            ) : null}
          </div>
          <CommandList>
            <CommandEmpty>
              {isLoading ? "Buscando municipios..." : emptyLabel}
            </CommandEmpty>
            <CommandGroup heading="Municipios">
              {options.slice(0, 15).map((municipality) => {
                const itemLabel = `${municipality.name}${
                  municipality.department ? ` - ${municipality.department}` : ""
                }`;

                return (
                  <CommandItem
                    key={municipality.id}
                    value={`${municipality.id} ${itemLabel}`}
                    onSelect={() => {
                      onValueChange(String(municipality.id), itemLabel);
                      setOpen(false);
                    }}
                  >
                    <span className="truncate">{itemLabel}</span>
                    <IconCheck
                      className={cn(
                        "ml-auto size-4",
                        value === String(municipality.id)
                          ? "opacity-100"
                          : "opacity-0",
                      )}
                    />
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
