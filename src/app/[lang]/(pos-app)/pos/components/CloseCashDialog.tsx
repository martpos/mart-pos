"use client";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { closeCashSessionAction } from "../actions";

const formSchema = z.object({
  closingCash: z
    .string()
    .min(1, "El monto final es obligatorio")
    .refine((val) => Number(val) >= 0, "El monto debe ser positivo"),
  pin: z.string(),
});

export function CloseCashDialog({
  sessionId,
  cashRegisterName,
  requirePin,
}: {
  sessionId: string;
  cashRegisterName: string;
  requirePin: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { closingCash: "", pin: "" },
  });

  const handleCloseCash = (values: z.infer<typeof formSchema>) => {
    startTransition(async () => {
      try {
        await closeCashSessionAction({
          sessionId,
          closingCash: Number(values.closingCash),
          pin: requirePin ? values.pin : null,
        });

        toast.success("✅ Caja cerrada correctamente");
        setIsOpen(false);
        form.reset();
        window.location.reload();
      } catch (error: any) {
        toast.error(error.message || "No se pudo cerrar la caja.");
      }
    });
  };

  return (
    <>
      <ButtonGroup aria-label="Button group">
        <Button
          size={"sm"}
          onClick={() => setIsOpen(true)}
          variant={"secondary"}
        >
          Cerrar Caja
        </Button>
        <Button
          size={"icon-sm"}
          onClick={() => setIsOpen(true)}
          variant="secondary"
        >
          <X />
        </Button>
      </ButtonGroup>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cerrar sesión de caja</DialogTitle>
            <DialogDescription>
              Ingresa el monto total final antes de cerrar la caja{" "}
              <b>{cashRegisterName}</b>. Este proceso no se puede deshacer.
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
                    <FormLabel>Monto final en caja</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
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
                      <FormLabel>PIN de seguridad</FormLabel>
                      <p className="text-xs text-muted-foreground mb-2">
                        Introduce tu PIN de 4 dígitos para confirmar el cierre.
                      </p>
                      <div className="flex justify-center">
                        <InputOTP
                          inputMode="numeric"
                          maxLength={4}
                          value={field.value}
                          onChange={(value) =>
                            form.setValue("pin", value, {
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
                  {isPending ? "Cerrando..." : "Confirmar cierre"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
