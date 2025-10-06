"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { createClient } from "@/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const schema = z.object({
  full_name: z.string().min(2, "Nombre requerido"),
  phone_number: z.string().optional(),
  second_phone_number: z.string().optional(),
  requieres_pin_cash_register: z.boolean(),
});

export function EditEmployeeDialog({
  employee,
  open,
  onOpenChange,
}: {
  employee: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const supabase = createClient();
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: employee.full_name,
      phone_number: employee.phone_number ?? "",
      second_phone_number: employee.second_phone_number ?? "",
      requieres_pin_cash_register:
        employee.requieres_pin_cash_register ?? false,
    },
  });

  const onSubmit = (values: z.infer<typeof schema>) => {
    startTransition(async () => {
      const { error } = await supabase.rpc("update_employee_data", {
        p_employee_id: employee.id,
        p_full_name: values.full_name,
        p_phone: values.phone_number,
        p_second_phone: values.second_phone_number,
        p_requieres_pin: values.requieres_pin_cash_register,
      });

      if (error) {
        toast.error("Error al actualizar empleado", {
          description: error.message,
        });
      } else {
        toast.success("Empleado actualizado correctamente");
        onOpenChange(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Editar empleado</DialogTitle>
          <DialogDescription>
            Modifica los datos personales del empleado. Solo los propietarios
            pueden realizar estos cambios.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5 mt-3"
          >
            <FormField
              control={form.control}
              name="full_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre completo</FormLabel>
                  <FormControl>
                    <Input placeholder="Nombre del empleado" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Teléfono principal</FormLabel>
                  <FormControl>
                    <Input placeholder="+57 300..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="second_phone_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Teléfono secundario</FormLabel>
                  <FormControl>
                    <Input placeholder="Opcional" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="requieres_pin_cash_register"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>Requiere PIN en caja</FormLabel>
                    <p className="text-sm text-muted-foreground">
                      Si está activo, el empleado deberá ingresar un PIN para
                      abrir caja.
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="rounded-md bg-muted/30 p-3 text-sm">
              <p>
                <span className="font-medium">Rol actual:</span>{" "}
                {employee.role.toUpperCase()}
              </p>
              <p className="text-muted-foreground">
                {employee.role === "owner"
                  ? "Control total sobre el negocio."
                  : employee.role === "admin"
                    ? "Gestión de tienda e inventario."
                    : "Solo acceso a ventas y stock de su tienda."}
              </p>
            </div>

            <Button type="submit" disabled={isPending} className="w-full">
              {isPending ? "Guardando..." : "Guardar cambios"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
