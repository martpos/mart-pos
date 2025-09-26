"use client";

import * as React from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";

// Esquema de validación con zod
const storeSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres."),
  legal_name: z.string().optional(),
  tax_id: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  currency_code: z.string().length(3, "Debe ser un código de 3 letras."),
  default_tax: z.coerce
    .number()
    .min(0, "No puede ser negativo")
    .max(100, "Máx 100"),
});

type StoreFormValues = z.infer<typeof storeSchema>;

interface DialogEditStoreProps {
  store: any; // Puedes tipar con tu interfaz de Store
  children: React.ReactNode;
  onSuccess?: () => void;
}

export function DialogEditStore({
  store,
  children,
  onSuccess,
}: DialogEditStoreProps) {
  const [open, setOpen] = React.useState(false);
  const supabase = createClient();
  const router = useRouter();

  const form = useForm<StoreFormValues>({
    resolver: zodResolver(storeSchema),
    defaultValues: {
      name: store.name || "",
      legal_name: store.legal_name || "",
      tax_id: store.tax_id || "",
      address: store.address || "",
      phone: store.phone || "",
      currency_code: store.currency_code || "USD",
      default_tax: store.default_tax ?? 0,
    },
  });

  async function onSubmit(values: StoreFormValues) {
    try {
      const { error } = await supabase
        .from("stores")
        .update({
          name: values.name,
          legal_name: values.legal_name,
          tax_id: values.tax_id,
          address: values.address,
          phone: values.phone,
          currency_code: values.currency_code.toUpperCase(),
          default_tax: values.default_tax,
          updated_at: new Date().toISOString(),
        })
        .eq("id", store.id);

      if (error) {
        toast.error("No pudimos actualizar la tienda", {
          description: error.message,
        });
        return;
      }

      toast.success("Tienda actualizada correctamente");
      setOpen(false);
      router.refresh();
      onSuccess?.();
    } catch (err: any) {
      console.error(err);
      toast.error("Hubo un problema al guardar los cambios");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar tienda</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre comercial</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej. Mi Tienda" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="legal_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Razón social</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej. Mi Empresa S.A." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tax_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tax ID</FormLabel>
                  <FormControl>
                    <Input placeholder="Identificación fiscal" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dirección</FormLabel>
                  <FormControl>
                    <Input placeholder="Dirección de la tienda" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Teléfono</FormLabel>
                  <FormControl>
                    <Input placeholder="Teléfono de contacto" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="currency_code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Moneda</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ej. USD"
                        {...field}
                        maxLength={3}
                        className="uppercase"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="default_tax"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Impuesto (%)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Guardando..." : "Guardar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
