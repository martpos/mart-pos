"use client";

import * as React from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

// ✅ Validación con Zod (puedes ampliar si quieres más reglas)
const formSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
});

export default function CreateCashRegisterModal() {
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  // react-hook-form + zod
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true);

    // Llamada al RPC (si quieres usar insert directo en lugar de RPC, también sirve)
    const { error } = await supabase.rpc("rpc_create_cash_register", {
      p_name: values.name,
    });

    setLoading(false);

    if (error) {
      console.error(error.message);
      toast.error("Error creando caja");
    } else {
      form.reset(); // limpia el formulario
      router.refresh();
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Crear Caja Registradora</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nueva Caja Registradora</DialogTitle>
          <DialogDescription>
            Crea una caja para tu tienda. El PIN inicial será “0000” hasta que
            lo cambies.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 mt-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de la caja</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej. Caja Principal" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-2">
              <Button type="submit" disabled={loading}>
                {loading ? "Guardando..." : "Crear"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
