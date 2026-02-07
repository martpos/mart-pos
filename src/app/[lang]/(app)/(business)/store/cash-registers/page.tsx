"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import GenericExpandableList from "@/pos/components/expandable-list";
import { GenericListSkeleton } from "@/pos/components/expandable-list-skeleton";
import { useCashRegisterStore } from "@/pos/hooks/use-cash-register-store";
import { useCashRegisters } from "@/pos/hooks/use-cash-registers";
import { useStore } from "@/pos/hooks/use-stores";
import {
  IconCheck,
  IconDeviceDesktop,
  IconDeviceDesktopAnalytics,
  IconLock,
} from "@tabler/icons-react";
import { toast } from "sonner";

export default function RegistersPage() {
  const activeStoreId = useStore((state) => state.activeStore?.id);

  const { data: registers, isLoading } = useCashRegisters(activeStoreId);

  const { selectedRegister, setRegister } = useCashRegisterStore();

  const handleSelectRegister = (reg: any) => {
    setRegister({ id: reg.id, name: reg.name });
    toast.success(`Caja "${reg.name}" seleccionada para este dispositivo`);
  };

  if (isLoading) return <GenericListSkeleton rows={5} />;

  return (
    <div className="p-4 flex h-full flex-col w-full gap-4">
      <GenericExpandableList
        items={registers || []}
        identifier={(item) => item.id}
        mainInfo={{
          title: (item) => item.name,
          subtitle: (item) => `ID: ${item.id.slice(0, 8)}`,
          mobileSubtitle: (item) => (item.is_active ? "Activa" : "Inactiva"),
          showImageContainer: true,
          fallbackIcon: (
            <IconDeviceDesktop className="size-5 text-muted-foreground" />
          ),
        }}
        actions={[
          {
            label: (item) =>
              selectedRegister?.id === item.id
                ? "Caja seleccionada"
                : "Seleccionar para vender",
            icon: (item) =>
              selectedRegister?.id === item.id ? (
                <IconCheck className="size-4 text-green-500" />
              ) : (
                <IconDeviceDesktopAnalytics className="size-4" />
              ),
            onClick: (item) => handleSelectRegister(item),
          },
        ]}
        columns={[
          {
            label: "Seguridad",
            render: (item) => (
              <div className="flex items-center gap-2">
                <IconLock className="size-4 text-muted-foreground" />
                <span className="text-xs font-medium">Requiere PIN</span>
              </div>
            ),
          },
          {
            label: "Estado Local",
            render: (item) => (
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "size-2 rounded-full animate-pulse",
                    selectedRegister?.id === item.id
                      ? "bg-green-500"
                      : "bg-transparent",
                  )}
                />
                <span className="text-[10px] uppercase tracking-wider font-bold">
                  {selectedRegister?.id === item.id
                    ? "Asignada a este equipo"
                    : ""}
                </span>
              </div>
            ),
          },
        ]}
        detailGroups={[
          {
            items: [
              { label: "Nombre de Caja", render: (item) => item.name },
              {
                label: "Estado",
                render: (item) => (item.is_active ? "Activa" : "Inactiva"),
              },
            ],
          },
          {
            items: [
              {
                label: "Fecha de Creación",
                render: (item) =>
                  new Date(item.created_at).toLocaleDateString(),
              },
              {
                label: "Última Modificación",
                render: (item) =>
                  new Date(item.updated_at).toLocaleDateString(),
              },
            ],
          },
        ]}
        statusBadge={(item) => (
          <Badge variant={item.is_active ? "secondary" : "destructive"}>
            {item.is_active ? "Activa" : "Inactiva"}
          </Badge>
        )}
      />

      {!selectedRegister && (
        <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-lg flex items-center gap-3">
          <IconLock className="size-5 text-orange-500" />
          <p className="text-sm text-orange-700 dark:text-orange-400 font-medium">
            No has seleccionado una caja para este dispositivo. Selecciona una
            para poder realizar ventas.
          </p>
        </div>
      )}
    </div>
  );
}
