import { Button } from "@/components/ui/button";
import { createServer } from "@/lib/supabase/server";
import CreateEmployeeModal from "./_components/create-employee-modal";
import { columns } from "./_components/columns";
import { DataTable } from "./_components/data-table";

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

  const { data: empData, error } = await supabase.rpc("get_store_employees", {
    p_store_id: storeId,
  });

  console.log(empData);
  console.log(error);

  employees = empData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Empleados</h1>
        <CreateEmployeeModal storeId={storeId}>
          <Button>+ Crear empleado</Button>
        </CreateEmployeeModal>
      </div>

      {/* Tabla */}
      <DataTable columns={columns} data={employees ?? []} />
    </div>
  );
}
