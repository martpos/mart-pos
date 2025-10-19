import { Button } from "@/components/ui/button";
import { createServer } from "@/lib/supabase/server";
import CreateEmployeeModal from "./_components/create-employee-modal";
import { columns } from "./_components/columns";
import { DataTable } from "./_components/data-table";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";

export default async function EmployeesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId } = await params;

  type Employee = {
    id: string;
    full_name: string;
    email: string | null;
    role: "owner" | "admin" | "cashier";
    is_active: boolean;
    last_login_at: string | null;
    created_at: string;
  };

  let employees: Employee[] | null = [];

  const { data: empData } = await supabase.rpc("get_store_employees", {
    p_store_id: storeId,
  });

  console.log(empData);

  employees = empData ?? [];

  const hasEmployees = employees?.length! > 0;

  return (
    <div className="space-y-6">
      {/* Header con título y CTA */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Empleados</h1>
          <p className="text-sm text-muted-foreground">
            Administra los usuarios que tienen acceso a esta tienda.
          </p>
        </div>

        <CreateEmployeeModal storeId={storeId}>
          <Button size="sm">+ Crear empleado</Button>
        </CreateEmployeeModal>
      </div>

      {/* Tabla o estado vacío */}
      {hasEmployees ? (
        <DataTable columns={columns} data={employees || []} />
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No hay empleados</EmptyTitle>
            <EmptyDescription>
              Actualmente no hay empleados asignados a esta tienda. Comienza
              agregando uno.
            </EmptyDescription>
          </EmptyHeader>

          <EmptyContent>
            <CreateEmployeeModal storeId={storeId}>
              <Button>+ Crear empleado</Button>
            </CreateEmployeeModal>
          </EmptyContent>
        </Empty>
      )}
    </div>
  );
}
