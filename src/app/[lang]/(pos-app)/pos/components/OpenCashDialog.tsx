"use client";

import { useTransition, useState } from "react";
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
import { openCashSessionAction } from "../actions";

interface OpenCashDialogProps {
  cashRegisterId: string;
  cashRegisterName: string;
  storeId: string;
  requirePin?: boolean;
}

const formSchema = z.object({
  amount: z
    .string()
    .min(1, "El monto inicial es obligatorio")
    .refine((val) => Number(val) >= 0, "El monto debe ser positivo"),
  pin: z.string().optional(),
});

export function OpenCashDialog({
  cashRegisterId,
  cashRegisterName,
  requirePin,
}: OpenCashDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { amount: "", pin: "" },
  });

  const handleOpenCash = (values: z.infer<typeof formSchema>) => {
    startTransition(async () => {
      try {
        await openCashSessionAction({
          cashRegisterId,
          openingCash: Number(values.amount),
          pin: requirePin ? values.pin : null,
        });

        toast.success("Caja abierta correctamente ✅");
        setIsOpen(false);
        form.reset();
        window.location.reload();
      } catch (error: any) {
        toast.error(error.message || "Error al abrir la caja.");
      }
    });
  };

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Abrir Caja</Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Abrir Caja</DialogTitle>
            <DialogDescription>
              Ingresa el monto inicial y, si se requiere, el PIN de la caja{" "}
              <b>{cashRegisterName}</b>.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleOpenCash)}
              className="space-y-4 mt-3"
            >
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monto inicial</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="Ej. 100.00"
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
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="PIN de acceso"
                          {...field}
                        />
                      </FormControl>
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
                  className="bg-primary text-primary-foreground"
                >
                  {isPending ? "Abriendo..." : "Confirmar Apertura"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
