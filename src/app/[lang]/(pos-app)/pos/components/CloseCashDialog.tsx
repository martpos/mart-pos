"use client";

import { useState, useTransition } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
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
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { closeCashSessionAction } from "../actions";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

const formSchema = z.object({
  closingCash: z
    .string()
    .min(1, "El monto final es obligatorio")
    .refine((val) => Number(val) >= 0, "El monto debe ser positivo"),
  pin: z.string(),
});

interface CloseCashDialogProps {
  sessionId: string;
  cashRegisterName: string;
  requirePin: boolean;
}

export function CloseCashDialog({
  sessionId,
  cashRegisterName,
  requirePin,
}: CloseCashDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { closingCash: "", pin: "" },
  });

  const handleCloseCash = (values: z.infer<typeof formSchema>) => {
    startTransition(async () => {
      console.log(sessionId);
      try {
        await closeCashSessionAction({
          sessionId,
          closingCash: Number(values.closingCash),
          pin: requirePin ? values.pin : null,
        });

        toast.success("Caja cerrada correctamente ✅");
        setIsOpen(false);
        form.reset();
        window.location.reload();
      } catch (error: any) {
        toast.error(error.message || "Error al cerrar la caja.");
      }
    });
  };

  return (
    <>
      <Button onClick={() => setIsOpen(true)} variant="destructive">
        Cerrar Caja
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cerrar Caja</DialogTitle>
            <DialogDescription>
              Confirma el cierre de la caja <b>{cashRegisterName}</b> e ingresa
              el monto final.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleCloseCash)}
              className="space-y-4 mt-3"
            >
              <FormField
                control={form.control}
                name="closingCash"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monto final</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        autoComplete="off"
                        placeholder="Ej. 250.00"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {requirePin && (
                <FormField
                  control={form.control}
                  name="pin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>PIN de la caja</FormLabel>
                      <div className="flex justify-center mt-2">
                        <InputOTP
                          autoComplete="off"
                          inputMode="numeric"
                          required
                          maxLength={4}
                          value={field.value}
                          onChange={(value) => {
                            form.setValue("pin", value, {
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
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <DialogFooter className="pt-2">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isPending}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isPending}
                  className="bg-destructive text-destructive-foreground"
                >
                  {isPending ? "Cerrando..." : "Confirmar Cierre"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
