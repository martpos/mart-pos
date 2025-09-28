import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export default async function StoreOverviewPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();
  const storeId = params.id;

  // Contar categorías
  const { count: categoriesCount } = await supabase
    .from("categories")
    .select("*", { count: "exact", head: true })
    .eq("store_id", storeId);

  // Contar productos
  const { count: productsCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("store_id", storeId);

  // Contar empleados
  const { count: employeesCount } = await supabase
    .from("employees")
    .select("*", { count: "exact", head: true })
    .eq("store_id", storeId);

  // Contar ventas completadas (ejemplo: solo las de hoy)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const { count: salesToday } = await supabase
    .from("sales")
    .select("*", { count: "exact", head: true })
    .eq("store_id", storeId)
    .eq("status", "completed")
    .gte("created_at", today.toISOString());

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader>
          <CardTitle>Categorías</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{categoriesCount ?? 0}</p>
          <p className="text-sm text-muted-foreground">
            registradas en esta tienda
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Productos</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{productsCount ?? 0}</p>
          <p className="text-sm text-muted-foreground">
            activos en el inventario
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Empleados</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{employeesCount ?? 0}</p>
          <p className="text-sm text-muted-foreground">
            vinculados a esta tienda
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ventas hoy</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{salesToday ?? 0}</p>
          <p className="text-sm text-muted-foreground">completadas en el día</p>
        </CardContent>
      </Card>
    </div>
  );
}
