"use client";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import {
  IconHistory,
  IconMinus,
  IconPlus,
  IconTag,
  IconTrash,
} from "@tabler/icons-react";

export function SidebarRight() {
  return (
    <Sidebar
      side="right"
      className="sticky top-0 hidden h-svh border-l lg:flex"
    >
      <SidebarHeader className="border-b px-4 flex justify-center h-16">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Venta</h2>

          <div className="flex">
            <Button
              size="icon-lg"
              className="text-muted-foreground"
              variant="secondary"
            >
              <IconHistory />
            </Button>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="flex-1 overflow-auto">
        <div className="divide-y">
          <div className="flex h-16 items-center gap-3 p-4">
            <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center">
              <IconTag className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                Marcadores Sharpie 12pzs
              </p>
              <p className="text-xs text-muted-foreground">$25.00</p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 bg-transparent"
              >
                <IconMinus className="h-3 w-3" />
              </Button>
              <span className="w-8 text-center text-sm">2</span>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 bg-transparent"
              >
                <IconPlus className="h-3 w-3" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive"
            >
              <IconTrash className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex h-16 items-center gap-3 p-4">
            <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center">
              <IconTag className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                Playera Algodón Básica
              </p>
              <p className="text-xs text-muted-foreground">$15.00</p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 bg-transparent"
              >
                <IconMinus className="h-3 w-3" />
              </Button>
              <span className="w-8 text-center text-sm">1</span>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 bg-transparent"
              >
                <IconPlus className="h-3 w-3" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive"
            >
              <IconTrash className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex h-16 items-center gap-3 p-4">
            <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center">
              <IconTag className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                Protector Solar FPS 50+
              </p>
              <p className="text-xs text-muted-foreground">$30.00</p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 bg-transparent"
              >
                <IconMinus className="h-3 w-3" />
              </Button>
              <span className="w-8 text-center text-sm">2</span>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 bg-transparent"
              >
                <IconPlus className="h-3 w-3" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive"
            >
              <IconTrash className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex h-16 items-center gap-3 p-4">
            <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center">
              <IconTag className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Café Soluble 200g</p>
              <p className="text-xs text-muted-foreground">$30.00</p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 bg-transparent"
              >
                <IconMinus className="h-3 w-3" />
              </Button>
              <span className="w-8 text-center text-sm">1</span>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 bg-transparent"
              >
                <IconPlus className="h-3 w-3" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive"
            >
              <IconTrash className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SidebarContent>
      <SidebarFooter className="p-4 space-y-2 border-t">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Productos</span>
            <span>6</span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>$155.00</span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground"> Impuesto</span>
            <span>$15.50</span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">Descuento</span>
            <span>$0.00</span>
          </div>

          <div className="border-t border-dashed" />

          <div className="flex justify-between text-xl font-bold">
            <span>Total</span>
            <span>$170.50</span>
          </div>
        </div>

        <Button
          variant="default"
          size="lg"
          className="w-full bg-blue-700 text-white hover:bg-blue-700/80"
        >
          Cobrar
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
