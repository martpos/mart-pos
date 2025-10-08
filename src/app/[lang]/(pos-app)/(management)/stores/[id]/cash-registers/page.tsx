import { Button } from "@/components/ui/button";
import { createServer } from "@/lib/supabase/server";
import { columns } from "./_components/columns";
import { IconFolderCode } from "@tabler/icons-react";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { DataTable } from "./_components/data-table";
import { CreateCashRegisterDialog } from "./_components/CreateCashRegisterDialog";

export default async function CashRegistersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const supabase = await createServer();
  const { id: store_id } = await params;

  const { data: cashRegisters, error } = await supabase.rpc(
    "get_store_cash_registers",
    { p_store_id: store_id }
  );

  if (error) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconFolderCode className="text-red-500" />
          </EmptyMedia>
          <EmptyTitle>Error al cargar las cajas</EmptyTitle>
          <EmptyDescription>
            {error.message || "Ocurrió un problema al obtener las cajas."}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  if (!cashRegisters || cashRegisters.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconFolderCode />
          </EmptyMedia>
          <EmptyTitle>No hay cajas registradoras</EmptyTitle>
          <EmptyDescription>
            Aún no se han creado cajas registradoras para esta tienda.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <CreateCashRegisterDialog storeId={store_id}>
            <Button>+ Crear caja registradora</Button>
          </CreateCashRegisterDialog>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Cajas registradoras</h1>
        <CreateCashRegisterDialog storeId={store_id}>
          <Button>+ Nueva caja</Button>
        </CreateCashRegisterDialog>
      </div>
      <DataTable columns={columns} data={cashRegisters ?? []} />
    </div>
  );
}
