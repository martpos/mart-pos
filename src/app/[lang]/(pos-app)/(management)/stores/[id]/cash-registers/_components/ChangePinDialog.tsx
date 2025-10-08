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

const schema = z.object({
  new_pin: z.string().length(4, "El PIN debe tener exactamente 4 dígitos"),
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

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { new_pin: "" },
  });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      setLoading(true);

      const { error } = await supabase.rpc("change_cash_register_pin", {
        p_cash_register_id: register.id,
        p_new_pin: values.new_pin,
      });

      if (error) throw error;

      toast.success("Pin actulizado");
      router.refresh();
      onOpenChange(false);
    } catch (err) {
      console.error("❌ Error al cambiar el PIN:", err);
      toast.error("Error al cambiar el PIN", {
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
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6 py-4 flex flex-col items-center"
          >
            <FormField
              control={form.control}
              name="new_pin"
              render={({ field }) => (
                <FormItem className="text-center">
                  <FormLabel>Nuevo PIN</FormLabel>

                  <div className="flex justify-center mt-2">
                    <InputOTP
                      maxLength={4}
                      value={field.value}
                      onChange={(value) => {
                        // 👇 Esto asegura que el valor se propague al formulario
                        form.setValue("new_pin", value, {
                          shouldValidate: true,
                        });
                      }}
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
              disabled={loading || form.watch("new_pin").length < 4}
            >
              {loading ? "Actualizando..." : "Cambiar PIN"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
