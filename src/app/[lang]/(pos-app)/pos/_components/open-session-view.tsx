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
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";
import { IconCashRegister, IconArrowLeft } from "@tabler/icons-react";
import { useRouter } from "next/navigation";

const formSchema = z.object({
  amount: z
    .string()
    .min(1, "El monto inicial es obligatorio")
    .refine((val) => Number(val) >= 0, "El monto debe ser positivo"),
  pin: z.string().optional(),
});

export function OpenSessionView({
  cashRegisterId,
  cashRegisterName,
  requirePin,
  total_registers,
}: {
  cashRegisterName: string;
  cashRegisterId: string;
  requirePin: boolean;
  total_registers: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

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

        toast.success("✅ La sesión de caja se abrió correctamente");
        setIsOpen(false);
        form.reset();
        window.location.reload();
      } catch (error: any) {
        toast.error(error.message || "No se pudo abrir la caja.");
      }
    });
  };

  return (
    <div className="relative flex flex-col items-center h-full justify-center w-full px-4">
      <div className="absolute top-0 left-4">
        {total_registers > 1 && (
          <Button
            variant="ghost"
            size="sm"
            className="flex items-center gap-2"
            onClick={() => router.push("/pos")}
          >
            <IconArrowLeft className="h-4 w-4" />
            Seleccionar otra caja
          </Button>
        )}
      </div>

      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconCashRegister className="h-8 w-8" />
          </EmptyMedia>
          <EmptyTitle>Caja sin sesión activa</EmptyTitle>
          <EmptyDescription>
            La caja <b>{cashRegisterName}</b> aún no tiene una sesión abierta.
            Antes de comenzar a vender, debes abrirla ingresando un
            <b> monto inicial</b>.
          </EmptyDescription>
        </EmptyHeader>

        <EmptyContent>
          <Button onClick={() => setIsOpen(true)}>Abrir caja</Button>
        </EmptyContent>
      </Empty>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Abrir sesión de caja</DialogTitle>
            <DialogDescription>
              Ingresa el monto inicial con el que comenzará la caja{" "}
              <b>{cashRegisterName}</b>. Este será el efectivo base disponible
              para las ventas de hoy.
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
                      <FormLabel>PIN de seguridad</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Introduce el PIN de acceso"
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
                  {isPending ? "Abriendo caja..." : "Confirmar apertura"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
