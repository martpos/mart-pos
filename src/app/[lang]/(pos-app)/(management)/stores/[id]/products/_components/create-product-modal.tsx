"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { createClient } from "@/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

// ✅ Esquema de validación
const productSchema = z.object({
  name: z.string().min(2, "El nombre es obligatorio"),
  price: z.coerce.number().nonnegative("El precio debe ser positivo"),
  sku: z.string().optional(),
  cost_price: z.coerce
    .number()
    .nonnegative("El costo debe ser positivo")
    .optional(),
  tax: z.coerce
    .number()
    .nonnegative("El impuesto debe ser positivo")
    .optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function ProductDialog({
  children,
  storeId,
}: {
  children: React.ReactNode;
  storeId: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      price: 0,
      sku: "",
      cost_price: 0,
      tax: 0,
    },
  });

  async function onSubmit(values: ProductFormValues) {
    try {
      setLoading(true);

      // 🧩 Crear producto mediante RPC segura
      const { data, error } = await supabase.rpc("create_product", {
        p_store_id: storeId,
        p_name: values.name,
        p_sku: values.sku || null,
        p_price: values.price,
        p_cost_price: values.cost_price || null,
        p_tax: values.tax || 0,
      });

      if (error) {
        console.error("Error al crear producto:", error);
        alert(`Error: ${error.message}`);
        return;
      }

      console.log("✅ Producto creado:", data);

      setOpen(false);
      form.reset();
      router.refresh();
    } catch (err: any) {
      console.error("Error inesperado:", err);
      alert("Ocurrió un error inesperado al crear el producto.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear producto</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Nombre */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Gaseosa 1.5L" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Precio */}
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Precio</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* SKU */}
            <FormField
              control={form.control}
              name="sku"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>SKU</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: SKU-001" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Costo */}
            <FormField
              control={form.control}
              name="cost_price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Costo</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Impuesto */}
            <FormField
              control={form.control}
              name="tax"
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

            {/* Botón */}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Creando..." : "Guardar producto"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
