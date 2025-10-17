"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(2, "Nombre muy corto"),
  legal_name: z.string().optional(),
  tax_id: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  currency_code: z.string().length(3, "Código de 3 letras"),
  default_tax: z.coerce.number().min(0),
});

type StoreForm = z.infer<typeof schema>;

export default function StoreSettingsCard({ store }: { store: any }) {
  const supabase = createClient();

  const form = useForm<StoreForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: store.name || "",
      legal_name: store.legal_name || "",
      tax_id: store.tax_id || "",
      address: store.address || "",
      phone: store.phone || "",
      city: store.city || "",
      country: store.country || "",
      currency_code: store.currency_code || "USD",
      default_tax: store.default_tax || 0,
    },
  });

  const onSubmit = async (values: StoreForm) => {
    const { error } = await supabase.rpc("edit_store", {
      p_store_id: store.id,
      p_name: values.name,
      p_address: values.address,
      p_phone: values.phone,
      p_logo_url: store.logo_url,
      p_legal_name: values.legal_name,
      p_default_tax: values.default_tax,
      p_currency_code: values.currency_code,
    });

    if (error) {
      if (error.message.includes("Access denied")) {
        toast.error("No tienes permisos para editar esta tienda.");
      } else {
        toast.error("Error actualizando tienda: " + error.message);
      }
    } else {
      toast.success("Tienda actualizada correctamente");
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Información general</CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Edita los datos fiscales y de contacto de la tienda. Esta información
          se mostrará en recibos, reportes y paneles administrativos.
        </p>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {/* Grupo 1 */}
            <div className="space-y-4">
              <FormField
                name="name"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre comercial</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Ej. Tienda El Buen Precio"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="legal_name"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Razón social</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Ej. Inversiones ABC S.A.S."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="tax_id"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>RUC / Tax ID</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ej. 123456789-0" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Grupo 2 */}
            <div className="space-y-4">
              <FormField
                name="address"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dirección</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Ej. Calle 123 #45-67, Bogotá"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="phone"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ej. +57 300 123 4567" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Grupo 3 */}
            <div className="space-y-4">
              <FormField
                name="city"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ciudad</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ej. Medellín" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="country"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>País</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ej. Colombia" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Grupo 4 */}
            <div className="space-y-4">
              <FormField
                name="currency_code"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Moneda</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ej. COP, USD, EUR" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="default_tax"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Impuesto por defecto (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        {...field}
                        placeholder="Ej. 19"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Botón */}
            <div className="col-span-full flex pt-4">
              <Button type="submit">Guardar cambios</Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
