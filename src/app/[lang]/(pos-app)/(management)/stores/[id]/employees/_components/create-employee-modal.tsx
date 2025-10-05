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

// 🧩 Validación con Zod
const employeeSchema = z.object({
  full_name: z.string().min(2, "Nombre requerido"),
  email: z.string().email("Email inválido"),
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
          return;
        }

        if (result.type === "success") {
          toast.success(result.message || "Empleado creado exitosamente");
        }

        if (result.type === "warning") {
          toast.warning(result.message || "No se pudo crear el empleado");
        }

        if (result.type === "info") {
          toast.info(result.message || "No se pudo crear el empleado");
        }

        setOpen(false);
        form.reset();
      } catch (err: any) {
        console.error("❌ Error creando empleado:", err);
        toast.error(err.message || "No se pudo crear el empleado");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent className="flex flex-col gap-0 p-0 sm:max-h-[min(640px,80vh)] sm:max-w-lg [&>button:last-child]:hidden">
        <div className="overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>Crear empleado</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Ingresa los datos básicos del empleado y asigna un rol.
            </p>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 mt-2"
            >
              {/* Nombre */}
              <FormField
                control={form.control}
                name="full_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre completo</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ej: Juan Pérez"
                        {...field}
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Email */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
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
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecciona rol" />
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

              <Button
                type="submit"
                disabled={isPending}
                className="w-full mt-4"
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isPending ? "Creando..." : "Guardar"}
              </Button>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
