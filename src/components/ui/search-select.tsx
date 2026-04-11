"use client";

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

export type SearchSelectOption = {
  value: string;
  label: string;
};

type SearchSelectProps = {
  value: string;
  options: SearchSelectOption[];
  onValueChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyLabel?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  /**
   * When true, whatever is typed in the search box is accepted as the value
   * even if it doesn't match any option. Useful for free-form fields like postal codes.
   */
  freeForm?: boolean;
};

export function SearchSelect({
  value,
  options,
  onValueChange,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  emptyLabel = "No results found.",
  disabled = false,
  freeForm = false,
  icon,
}: SearchSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return options;
    const q = search.toLowerCase();
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q),
    );
  }, [options, search]);

  const selectedLabel = useMemo(
    () => options.find((o) => o.value === value)?.label ?? value,
    [options, value],
  );

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      if (freeForm && search.trim() && search !== value) {
        onValueChange(search.trim());
      }
      setSearch("");
    }
    setOpen(next);
  };

  const handleClear = () => {
    onValueChange("");
    setSearch("");
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className="h-9 w-full justify-between px-3 font-normal shadow-none"
        >
          <span className="flex items-center gap-2 min-w-0">
            {icon && (
              <span className="shrink-0 text-muted-foreground">{icon}</span>
            )}
            <span
              className={cn(
                "truncate text-left",
                value ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {value ? selectedLabel : placeholder}
            </span>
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
              onValueChange={setSearch}
              className="pr-8"
            />
            {(search || value) && (
              <button
                type="button"
                onClick={handleClear}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Clear"
              >
                <IconX className="size-4" />
              </button>
            )}
          </div>
          <CommandList>
            <CommandEmpty>
              {freeForm && search.trim()
                ? null
                : emptyLabel}
            </CommandEmpty>
            {freeForm && search.trim() && (
              <CommandGroup>
                <CommandItem
                  value={search}
                  onSelect={() => {
                    onValueChange(search.trim());
                    setSearch("");
                    setOpen(false);
                  }}
                >
                  <span className="truncate">{search.trim()}</span>
                  <IconCheck className="ml-auto size-4 opacity-0" />
                </CommandItem>
              </CommandGroup>
            )}
            {filtered.length > 0 && (
              <CommandGroup>
                {filtered.slice(0, 50).map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={() => {
                      onValueChange(option.value);
                      setSearch("");
                      setOpen(false);
                    }}
                  >
                    <span className="truncate">{option.label}</span>
                    <IconCheck
                      className={cn(
                        "ml-auto size-4",
                        value === option.value ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
