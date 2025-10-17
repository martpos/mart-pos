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
          <EmptyMedia variant="icon" className="bg-red-100 dark:bg-red-900/20">
            <IconFolderCode className="h-10 w-10 text-red-500 dark:text-red-400" />
          </EmptyMedia>
          <EmptyTitle>Error al cargar las cajas</EmptyTitle>
          <EmptyDescription>
            {error.message ||
              "Ocurrió un problema al obtener las cajas registradoras."}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const hasCashRegisters = cashRegisters && cashRegisters.length > 0;

  if (!hasCashRegisters) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconFolderCode className="h-10 w-10 text-muted-foreground" />
          </EmptyMedia>
          <EmptyTitle>No hay cajas registradoras</EmptyTitle>
          <EmptyDescription>
            Todavía no se ha creado ninguna caja registradora para esta tienda.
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
      {/* Header con título y CTA */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Cajas registradoras</h1>
          <p className="text-sm text-muted-foreground">
            Visualiza y gestiona las cajas activas de esta tienda.
          </p>
        </div>

        <CreateCashRegisterDialog storeId={store_id}>
          <Button size="sm">+ Nueva caja</Button>
        </CreateCashRegisterDialog>
      </div>

      {/* Tabla con datos */}
      <DataTable columns={columns} data={cashRegisters} />
    </div>
  );
}
