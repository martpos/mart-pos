"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import i18nConfig from "@/i18n-config";
import { bgGradient } from "@/lib/bg-gradient";
import { cn } from "@/lib/utils";
import {
  IconBarcode,
  IconCashRegister,
  IconChevronLeft,
  IconSearch,
  IconSelector,
  IconSlash,
  IconSmartHome,
  IconX,
} from "@tabler/icons-react";
import { useCurrentLocale } from "next-i18n-router/client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SidebarRight } from "./_components/pos-sidebar-right";

const dataDropdown = {
  name: "Mi Negocio",
  cash_register: "Caja Principal",
  items: [
    { name: "Cash Register 1", id: "register_1" },
    { name: "Cash Register 2", id: "register_2" },
  ],
};

export default function Layout({ children }: { children?: React.ReactNode }) {
  const [activeRegister, setActiveRegister] = useState(dataDropdown.items[0]);
  const [openModal, setOpenModal] = useState(false);
  const { push } = useRouter();
  const lang = useCurrentLocale(i18nConfig);

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "450px",
        } as React.CSSProperties
      }
      open={false}
    >
      <SidebarInset className="flex flex-col h-[100vh] overflow-hidden">
        <div className="sticky top-0 z-30 bg-background">
          <div className="h-14 gap-1 flex justify-between items-center p-3">
            <div className="flex items-center gap-[2px] border-b border-transparent">
              <div className="flex max-md:gap-1!">
                <Image
                  src={"/logo-light.svg"}
                  alt="Logo"
                  width={33}
                  height={33}
                  className="invert dark:invert-0"
                />
              </div>
              <span>
                <IconSlash className="size-5! text-muted-foreground/20" />
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="lg"
                    variant="ghost"
                    className="w-fit  p-1! flex items-center gap-3 text-left"
                  >
                    {/* Icon */}
                    <div
                      className={cn(
                        "text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-md shrink-0",
                        bgGradient[dataDropdown.name[0].toLowerCase()] ??
                          bgGradient.default,
                      )}
                    >
                      <IconSmartHome className="size-3! fill-white text-white" />
                    </div>

                    {/* Text */}
                    <div className="flex-1 leading-tight">
                      <div className="text-sm font-medium truncate">
                        {dataDropdown.name}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">
                        {activeRegister.name}
                      </div>
                    </div>

                    <IconSelector className="size-4 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  className="min-w-56 rounded-lg"
                  align="start"
                  side={"right"}
                  alignOffset={10}
                  sideOffset={10}
                >
                  <DropdownMenuLabel className="text-xs text-muted-foreground">
                    Cash registers
                  </DropdownMenuLabel>

                  {dataDropdown.items.map((item) => (
                    <DropdownMenuItem
                      key={item.id}
                      className="gap-2 p-2"
                      onClick={() => setActiveRegister(item)}
                    >
                      <div
                        className={cn(
                          "flex size-6 items-center justify-center rounded-md bg-muted",
                        )}
                      >
                        <IconCashRegister className="size-4!" />
                      </div>
                      {item.name}
                    </DropdownMenuItem>
                  ))}

                  <DropdownMenuSeparator />

                  <DropdownMenuItem className="gap-2 p-2 text-muted-foreground">
                    Manage registers
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <Button
              size="lg"
              variant="ghost"
              className="w-fit p-1 h-10! flex text-left gap-2"
              onClick={() => setOpenModal(true)}
            >
              <div className="flex-1 text-right leading-tight">
                <div className="text-sm text-right font-medium">
                  Cerrar caja
                </div>
                <div className="text-xs text-right text-muted-foreground">
                  Jefferson · Cajero
                </div>
              </div>
              <div className="flex w-9 h-9 border items-center justify-center rounded-md bg-muted shrink-0">
                <IconX className="size-4 text-muted-foreground" />
              </div>
            </Button>
          </div>
          <div className="h-[72px] gap-4 flex justify-between border-b items-center pt-1 p-4">
            <InputGroup>
              <InputGroupInput placeholder="Buscar un producto..." />
              <InputGroupAddon>
                <IconSearch />
              </InputGroupAddon>
            </InputGroup>
            <Tabs defaultValue="preview">
              <TabsList className="h-10">
                <TabsTrigger value="preview">
                  <IconSearch />
                </TabsTrigger>
                <TabsTrigger value="code">
                  <IconBarcode />
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
        {children}
        <div className="h-16 flex items-center border-t px-4">
          <Button asChild size="lg" variant="ghost" className="px-2!">
            <Link href={`/${lang}/store/dashboard`}>
              <IconChevronLeft />
              Volver a la tienda
            </Link>
          </Button>

          <div />
        </div>
      </SidebarInset>

      <SidebarRight />
      <Dialog open={openModal} onOpenChange={setOpenModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cerrar caja</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que deseas cerrar la caja? Esta acción no se
              puede deshacer.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpenModal(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                console.log("Caja cerrada!");
                push(`/${lang}/store/dashboard`);
                setOpenModal(false);
              }}
            >
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}
