"use client";

import * as React from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Search } from "lucide-react";

export function CommandMenu() {
  const [open, setOpen] = React.useState(false);
  const [isMac, setIsMac] = React.useState(false);

  React.useEffect(() => {
    setIsMac(navigator.platform.toLowerCase().includes("mac"));
  }, []);

  const toggle = React.useCallback(() => {
    setOpen((prev) => !prev);
  }, []);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggle();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  return (
    <>
      <Button
        variant="secondary"
        className="w-full h-10 px-3 border justify-between"
        onClick={() => setOpen(true)}
        aria-label="Open command menu"
        size="lg"
      >
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 opacity-70" />
          <span className="text-muted-foreground">Search</span>
        </div>

        <div className="hidden md:flex text-muted-foreground items-center">
          {isMac ? (
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <span>+</span>
              <Kbd>K</Kbd>
            </KbdGroup>
          ) : (
            <KbdGroup>
              <Kbd>Ctrl</Kbd>
              <span className="mx-1">+</span>
              <Kbd>K</Kbd>
            </KbdGroup>
          )}
        </div>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search actions, products, or commands…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>

          <CommandGroup heading="Sales">
            <CommandItem>New Sale</CommandItem>
            <CommandItem>Hold Sale</CommandItem>
            <CommandItem>Search Product</CommandItem>
          </CommandGroup>

          <CommandGroup heading="Operations">
            <CommandItem>Reports</CommandItem>
            <CommandItem>Inventory</CommandItem>
          </CommandGroup>

          <CommandGroup heading="System">
            <CommandItem>Settings</CommandItem>
            <CommandItem>Logout</CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
