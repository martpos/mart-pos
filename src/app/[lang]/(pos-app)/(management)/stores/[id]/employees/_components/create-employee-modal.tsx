"use client";

import { useState, useTransition } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { inviteEmployeeAction } from "../actions";

// 🧩 Esquema de validación
const employeeSchema = z.object({
  full_name: z.string().min(2, "El nombre es obligatorio"),
  email: z.string().email("Correo electrónico inválido"),
  phone_number: z
    .string()
    .regex(/^\d{7,15}$/, "Número de teléfono inválido")
    .optional()
    .or(z.literal("")),
  role: z.enum(["admin", "cashier"]),
});

type EmployeeFormValues = z.infer<typeof employeeSchema>;

export default function CreateEmployeeModal({
  children,
  storeId,
}: {
  children: React.ReactNode;
  storeId: string;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      full_name: "",
      email: "",
      phone_number: "",
      role: "cashier",
    },
  });

  async function onSubmit(values: EmployeeFormValues) {
    startTransition(async () => {
      try {
        const result = await inviteEmployeeAction({
          storeId,
          full_name: values.full_name,
          email: values.email,
          role: values.role,
        });

        if (result.type === "error") {
          toast.error(result.message || "No se pudo crear el empleado");
        } else if (result.type === "success") {
          toast.success(result.message || "Empleado creado correctamente");
        } else if (result.type === "warning") {
          toast.warning(result.message);
        } else if (result.type === "info") {
          toast.info(result.message);
        }

        setOpen(false);
        form.reset();
      } catch (err: any) {
        console.error("❌ Error:", err);
        toast.error("Error inesperado al crear empleado");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Invitar nuevo empleado</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Completa los siguientes campos para invitar a un nuevo miembro del
            equipo.
          </p>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pt-2"
          >
            {/* Nombre completo */}
            <FormField
              control={form.control}
              name="full_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre completo</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Carla Rodríguez"
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Correo electrónico */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Correo electrónico</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="ejemplo@correo.com"
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Teléfono (opcional) */}
            <FormField
              control={form.control}
              name="phone_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Teléfono (opcional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: 0991234567"
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Rol */}
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rol</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={isPending}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un rol" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="admin">Administrador</SelectItem>
                      <SelectItem value="cashier">Cajero</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Botón */}
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isPending ? "Invitando..." : "Crear empleado"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
