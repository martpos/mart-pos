"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

// ✅ Validación
const schema = z.object({
  name: z.string().min(2, "El nombre es obligatorio"),
  pin: z.string().length(4, "El PIN debe tener exactamente 4 dígitos"),
});

export function CreateCashRegisterDialog({
  storeId,
  children,
}: {
  storeId: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      pin: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      setLoading(true);

      const { error } = await supabase.rpc("create_cash_register", {
        p_store_id: storeId,
        p_name: values.name,
        p_pin: values.pin,
      });

      if (error) throw error;

      setOpen(false);
      form.reset();
      toast.success("Caja registradora creada");
      router.refresh();
    } catch (err) {
      toast.error("Error al crear la caja registradora", {
        description: (err as Error).message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear nueva caja registradora</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6 py-2"
          >
            {/* 🏷 Nombre de la caja */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de la caja</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Caja Principal" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* 🔐 PIN inicial */}
            <FormField
              control={form.control}
              name="pin"
              render={({ field }) => (
                <FormItem className="text-center">
                  <FormLabel>PIN inicial</FormLabel>
                  <div className="flex justify-center mt-2">
                    <InputOTP
                      maxLength={4}
                      value={field.value}
                      onChange={(val) =>
                        form.setValue("pin", val, { shouldValidate: true })
                      }
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                  <FormMessage className="mt-2 text-center" />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={loading || form.watch("pin").length < 4}
            >
              {loading ? "Creando..." : "Guardar caja"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
