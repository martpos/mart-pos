import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createServer } from "@/lib/supabase/server";
import { MoreVerticalIcon, Store } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default async function StoresPage() {
  const supabase = await createServer();

  const { data: stores, error: storesError } = await supabase
    .rpc("get_user_stores")
    .select(
      "id, name, logo_url, is_active, created_at, currency_code, default_tax, address, phone, legal_name, tax_id"
    );

  if (storesError) {
    return <div>Error al cargar tiendas: {storesError.message}</div>;
  }

  if (!stores || stores.length === 0) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        No tienes tiendas asociadas
      </div>
    );
  }

  return (
    <>
      <SiteHeader>All Stores</SiteHeader>
      <div className="h-full w-full space-y-10 p-4 py-6 md:px-16 md:py-10">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <Card key={store.id} className="group overflow-hidden border">
              <CardContent className="flex flex-col items-center justify-between text-sm">
                <div className="flex w-full gap-4 items-center">
                  {store.logo_url ? (
                    <div className="h-12 w-12 relative rounded-md border">
                      <Image
                        fill
                        src={store.logo_url}
                        alt={store.name}
                        className="object-cover rounded-md"
                      />
                    </div>
                  ) : (
                    <div className="h-12 w-12 flex items-center justify-center bg-muted rounded-md">
                      <Store className="h-7 stroke-[1.5px] w-7 text-muted-foreground" />
                    </div>
                  )}

                  <div className="flex-1 space-y-0.5">
                    <h4 className="text-base font-medium">{store.name}</h4>
                    <Badge variant={store.is_active ? "green" : "secondary"}>
                      {store.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant={"ghost"} size={"icon"}>
                        <MoreVerticalIcon />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>
                        <Link href={`/stores/${store.id}`}>View Store</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Link href={`/stores/${store.id}/settings`}>
                          Configuration
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
