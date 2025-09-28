import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Store,
  MapPin,
  Phone,
  Building2,
  Hash,
  Coins,
  Percent,
} from "lucide-react";
import { IconBuildingStore } from "@tabler/icons-react";
import Image from "next/image";
import { DialogEditStore } from "./components/dialog-edit-store";
import Link from "next/link";

export default async function StoresPage() {
  const supabase = await createClient();

  // Business (mínimo)
  const { data: business } = await supabase
    .from("business")
    .select("id, created_at")
    .single();

  // Stores
  const { data: stores } = await supabase
    .from("stores")
    .select(
      "id, name, legal_name, tax_id, address, phone, logo_url, currency_code, default_tax, is_active, created_at"
    )
    .eq("business_id", business?.id);

  if (!business || !stores) return <div>No data</div>;

  const singleStore = stores.length === 1 ? stores[0] : null;

  // Employees solo si hay una tienda
  let employees: any[] = [];
  if (singleStore) {
    const { data: empData } = await supabase
      .from("employees")
      .select("id, full_name, email, role, is_active, created_at")
      .eq("store_id", singleStore.id);
    employees = empData || [];
  }

  return (
    <div className="h-full w-full space-y-6 p-4 py-6 md:px-16 md:py-10">
      {singleStore ? (
        <Card>
          <CardHeader className="flex flex-row items-center gap-4">
            {singleStore.logo_url ? (
              <Image
                height={56}
                width={56}
                src={singleStore.logo_url}
                alt={singleStore.name}
                className="h-10 w-10 rounded-lg border"
              />
            ) : (
              <IconBuildingStore className="h-10 w-10 text-muted-foreground" />
            )}
            <div className="flex-1">
              <CardTitle className="text-lg">{singleStore.name}</CardTitle>
              <p className="text-sm text-muted-foreground">
                Creado el{" "}
                {new Date(singleStore.created_at).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <DialogEditStore store={singleStore}>
                <Button variant={"outline"} size="sm">
                  Editar
                </Button>
              </DialogEditStore>
              <Button size="sm">
                <Link href={`/stores/${singleStore.id}`}> Administrar</Link>
              </Button>
            </div>
          </CardHeader>

          <Separator />

          <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-4 text-sm">
            <div>
              <p className="flex items-center gap-1 text-muted-foreground">
                <Coins className="h-4 w-4" /> Moneda
              </p>
              <p className="ml-5 font-medium">
                {singleStore.currency_code || "—"}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-muted-foreground">
                <Percent className="h-4 w-4" /> Impuesto por defecto
              </p>
              <p className="ml-5 font-medium">
                {singleStore.default_tax !== null
                  ? `${singleStore.default_tax}%`
                  : "—"}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="h-4 w-4" /> Dirección
              </p>
              <p className="ml-5 font-medium">{singleStore.address || "—"}</p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-muted-foreground">
                <Phone className="h-4 w-4" /> Teléfono
              </p>
              <p className="ml-5 font-medium">{singleStore.phone || "—"}</p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-muted-foreground">
                <Building2 className="h-4 w-4" /> Razón social
              </p>
              <p className="ml-5 font-medium">
                {singleStore.legal_name || "—"}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-muted-foreground">
                <Hash className="h-4 w-4" /> Tax ID
              </p>
              <p className="ml-5 font-medium">{singleStore.tax_id || "—"}</p>
            </div>
          </CardContent>

          {/* Sección empleados */}
          <Separator className="my-4" />
          <div className="p-4">
            <h3 className="text-sm font-semibold mb-2">Empleados</h3>
            {employees.length > 0 ? (
              <ul className="space-y-2">
                {employees.map((emp) => (
                  <li
                    key={emp.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <div>
                      <p className="font-medium">{emp.full_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {emp.email} — {emp.role}
                      </p>
                    </div>
                    <Badge
                      variant={emp.is_active ? "secondary" : "destructive"}
                      className="ml-2"
                    >
                      {emp.is_active ? "Activo" : "Inactivo"}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">Sin empleados</p>
            )}
          </div>
        </Card>
      ) : (
        <div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stores.map((store) => (
              <Card key={store.id} className="hover:shadow-md transition">
                <CardHeader className="flex items-center gap-3">
                  {store.logo_url ? (
                    <Image
                      height={56}
                      width={56}
                      src={store.logo_url}
                      alt={store.name}
                      className="h-10 w-10 rounded-md border"
                    />
                  ) : (
                    <Store className="h-6 w-6 text-muted-foreground" />
                  )}
                  <div className="flex-1">
                    <CardTitle className="text-base">{store.name}</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Creado el{" "}
                      {new Date(store.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge
                    variant={store.is_active ? "secondary" : "destructive"}
                  >
                    {store.is_active ? "Activo" : "Inactivo"}
                  </Badge>
                </CardHeader>
                <CardContent className="text-sm flex items-center justify-between">
                  <p className="text-muted-foreground">
                    ID:{" "}
                    <span className="font-mono">{store.id.slice(0, 6)}…</span>
                  </p>
                  <Button variant="outline" size="sm">
                    Ver detalles
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
