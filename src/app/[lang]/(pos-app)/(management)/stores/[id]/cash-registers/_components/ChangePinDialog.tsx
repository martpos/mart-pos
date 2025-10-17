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
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

// 🔒 Validación con posibles restricciones de seguridad
const schema = z.object({
  new_pin: z
    .string()
    .length(4, "El PIN debe tener 4 dígitos")
    .refine((val) => val !== "0000", {
      message: "El PIN no puede ser 0000",
    }),
});

export function ChangePinDialog({
  register,
  open,
  onOpenChange,
}: {
  register: { id: string; name: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { new_pin: "" },
    mode: "onChange", // para validación en tiempo real
  });

  const { isValid } = form.formState;

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      setLoading(true);

      const { error } = await supabase.rpc("change_cash_register_pin", {
        p_cash_register_id: register.id,
        p_new_pin: values.new_pin,
      });

      if (error) throw error;

      toast.success("PIN actualizado correctamente");
      router.refresh();
      onOpenChange(false);
      form.reset();
    } catch (err) {
      toast.error("Error al actualizar el PIN", {
        description: (err as Error).message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cambiar PIN de {register.name}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            El PIN es un código de 4 dígitos que se usará para acceder a esta
            caja registradora. Asegúrate de elegir un PIN seguro y fácil de
            recordar para el personal autorizado.
          </p>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6 py-4 flex flex-col items-start"
          >
            <FormField
              control={form.control}
              name="new_pin"
              render={({ field }) => (
                <FormItem className="text-start">
                  <FormLabel>Nuevo PIN</FormLabel>
                  <div className="flex justify-start mt-2">
                    <InputOTP
                      maxLength={4}
                      value={field.value}
                      onChange={(value) =>
                        form.setValue("new_pin", value, {
                          shouldValidate: true,
                        })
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
              disabled={loading || !isValid}
            >
              {loading ? "Actualizando..." : "Cambiar PIN"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
