import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { Input } from "@/components/ui/input";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { SidebarRight } from "./sidebar-right";
import { products_list } from "./products-list";
import Image from "next/image";
import { icons_products } from "./icons-producots";

const categoryColors: {
  [key: string]: string;
} = {
  Bebidas: "bg-blue-100",
  Panadería: "bg-yellow-100",
  Lácteos: "bg-amber-100",
  Frutas: "bg-green-100",
  Granos: "bg-orange-100",
  Carnes: "bg-pink-100",
  Despensa: "bg-neutral-100",
  Higiene: "bg-purple-100",
  Limpieza: "bg-teal-100",
  Verduras: "bg-lime-100",
};

export default function Page() {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "25rem",
          "--sidebar-width-mobile": "20rem",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
      defaultOpen={false}
      open={false}
    >
      <AppSidebar variant="sidebar" collapsible="icon" />
      <SidebarInset>
        <SiteHeader isToogle={false}>Lista de productos</SiteHeader>
        <div className="flex-1 flex p-5 flex-col gap-5">
          <div className="*:not-first:mt-2">
            <div className="flex rounded-md">
              <Input
                className="-me-px flex-1 rounded-e-none shadow-none focus-visible:z-10"
                placeholder="Buscar productos por nombre, categoría o código"
              />
              <button className="border-input bg-background text-foreground hover:bg-accent hover:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 inline-flex items-center rounded-e-md border px-3 text-sm font-medium transition-[color,box-shadow] outline-none focus:z-10 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50">
                Buscar
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {products_list.map((product, index) => (
              <div
                key={index}
                className="border bg-card rounded-lg p-4 transition-shadow cursor-pointer"
              >
                <Image
                  alt={product.name}
                  src={icons_products[product.icon]}
                  width={100}
                  height={100}
                  className={`aspect-square  w-full bg-pastel-blue ${
                    categoryColors[product.category]
                  } p-10 rounded-md mb-3`}
                />

                <h3 className="font-medium text-sm">{product.name}</h3>
                <p className="text-xs text-muted-foreground mb-2">
                  {product.category}
                </p>
                <p className="font-bold text-lg">${product.price.toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      </SidebarInset>
      <SidebarRight side="right" variant="sidebar" collapsible="none" />
    </SidebarProvider>
  );
}
