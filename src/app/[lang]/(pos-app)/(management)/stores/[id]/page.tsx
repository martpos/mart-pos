import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { createServer } from "@/lib/supabase/server";
import { Layers, Package, Users, ShoppingCart } from "lucide-react";

export default async function StoreOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId } = await params;

  const { count: categoriesCount } = await supabase
    .from("categories")
    .select("id", { count: "exact", head: true })
    .eq("store_id", storeId);

  const { count: productsCount } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("store_id", storeId);

  const { data: empData } = await supabase
    .rpc("get_store_employees", { p_store_id: storeId })
    .select("id");

  const employees = empData ?? [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const { count: salesToday } = await supabase
    .from("sales")
    .select("id", { count: "exact", head: true })
    .eq("store_id", storeId)
    .eq("status", "completed")
    .gte("created_at", today.toISOString());

  return (
    <div className="space-y-6">
      {/* Título y descripción del overview */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Resumen general
        </h2>
        <p className="text-muted-foreground text-sm">
          Una visión rápida del estado actual de tu tienda.
        </p>
      </div>

      {/* Grid de tarjetas de métricas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <OverviewCard
          title="Categorías"
          value={categoriesCount ?? 0}
          description="registradas en esta tienda"
          icon={<Layers className="h-5 w-5 text-muted-foreground" />}
        />
        <OverviewCard
          title="Productos"
          value={productsCount ?? 0}
          description="activos en el inventario"
          icon={<Package className="h-5 w-5 text-muted-foreground" />}
        />
        <OverviewCard
          title="Empleados"
          value={employees.length}
          description="vinculados a esta tienda"
          icon={<Users className="h-5 w-5 text-muted-foreground" />}
        />
        <OverviewCard
          title="Ventas hoy"
          value={salesToday ?? 0}
          description="completadas durante el día"
          icon={<ShoppingCart className="h-5 w-5 text-muted-foreground" />}
        />
      </div>
    </div>
  );
}

// Componente reutilizable para tarjetas
function OverviewCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <Card className="">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
