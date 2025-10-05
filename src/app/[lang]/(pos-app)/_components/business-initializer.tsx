"use client";

import { createClient } from "@/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";

const formSchema = z.object({
  store_name: z.string().min(2, "El nombre de la tienda es obligatorio"),
  register_name: z.string().min(2, "El nombre de la caja es obligatorio"),
});

export function BusinessCreateAlertForm() {
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      store_name: "Sucursal Principal",
      register_name: "Caja Principal",
    },
  });

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const { data, error } = await supabase.rpc(
          "check_user_business_status"
        );

        console.log(data);

        if (error) throw error;

        if (data?.has_business || data?.has_employee) {
          setOpen(false);
        } else {
          setOpen(true);
        }
      } catch (err: any) {
        console.error("Error checking business status:", err);
        toast.error("Error verificando el estado del negocio.");
      } finally {
        setLoading(false);
      }
    };

    checkStatus();
  }, [supabase]);

  async function handleCreate(values: z.infer<typeof formSchema>) {
    try {
      setSubmitting(true);
      const { error } = await supabase.rpc("create_business", {
        p_store_name: values.store_name,
        p_register_name: values.register_name,
      });

      if (error) throw error;

      toast.success("🎉 Negocio creado con éxito");
      setOpen(false);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Error al crear el negocio");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return null;

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>🚀 Configurar tu negocio</AlertDialogTitle>
          <AlertDialogDescription>
            Completa los datos para crear tu tienda principal y la caja inicial.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleCreate)}
            className="space-y-4 mt-4"
          >
            <FormField
              control={form.control}
              name="store_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de la tienda principal</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Tienda Central"
                      disabled={submitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="register_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de la caja inicial</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Caja 1"
                      disabled={submitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <AlertDialogFooter className="pt-2">
              ∏{" "}
              <Button type="submit" disabled={submitting}>
                {submitting ? "Creando..." : "Crear negocio"}
              </Button>
            </AlertDialogFooter>
          </form>
        </Form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
