"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  addMonths,
  addYears,
  format,
  startOfMonth,
  startOfYear,
} from "date-fns";
import { IconPackageImport } from "@tabler/icons-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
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
import { Calendar } from "@/components/ui/calendar";
import { Product } from "@/pos/hooks/use-products";
import { useProductStock } from "@/pos/hooks/use-product-stock";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  qty: z.coerce.number().positive("La cantidad debe ser mayor a 0"),
  cost: z.coerce.number().min(0, "El costo no puede ser negativo"),
  expirationDate: z.date().nullable().optional(),
});

interface AddStockSheetProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AddStockSheet({
  product,
  isOpen,
  onClose,
}: AddStockSheetProps) {
  const { addStock, isPending } = useProductStock();
  const today = new Date();
  const [month, setMonth] = useState(today);

  const dynamicSchema = formSchema.superRefine((data, ctx) => {
    if (product?.has_expiration && !data.expirationDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "La fecha de vencimiento es obligatoria para este producto",
        path: ["expirationDate"],
      });
    }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(dynamicSchema),
    defaultValues: {
      qty: 1,
      cost: 0,
      expirationDate: null,
    },
  });

  useEffect(() => {
    if (product && isOpen) {
      form.reset({
        qty: 1,
        cost: product.cost_price || 0,
        expirationDate: null,
      });
      setMonth(today);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product, isOpen]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!product) return;
    const result = await addStock({
      productId: product.id,
      qty: values.qty,
      cost: values.cost,
      expirationDate: values.expirationDate?.toISOString() || null,
    });
    if (result.success) onClose();
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center gap-3">
            <SheetTitle>Agregar Stock</SheetTitle>
          </div>
          <SheetDescription>
            Incrementar inventario para:{" "}
            <span className="text-foreground">{product?.name}</span>
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6 px-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="qty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cantidad</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cost"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Costo Unitario</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {product?.has_expiration && (
              <FormField
                control={form.control}
                name="expirationDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="mb-2">
                      Fecha de Vencimiento{" "}
                      <span className="text-destructive">*</span>
                    </FormLabel>
                    <div
                      className={cn(
                        "rounded-md border",
                        form.formState.errors.expirationDate &&
                          "border-destructive",
                      )}
                    >
                      <div className="flex max-sm:flex-col">
                        <div className="relative py-2 max-sm:order-1 max-sm:border-t sm:w-32 bg-muted/20">
                          <div className="h-full sm:border-e">
                            <div className="flex flex-col px-2 gap-0.5">
                              {[
                                { label: "Hoy", date: today },
                                {
                                  label: "Próx. Mes",
                                  date: startOfMonth(addMonths(today, 1)),
                                },
                                {
                                  label: "3 Meses",
                                  date: startOfMonth(addMonths(today, 3)),
                                },
                                {
                                  label: "6 Meses",
                                  date: startOfMonth(addMonths(today, 6)),
                                },
                                {
                                  label: "8 Meses",
                                  date: startOfMonth(addMonths(today, 8)),
                                },
                                {
                                  label: "Próx. Año",
                                  date: startOfYear(addYears(today, 1)),
                                },
                              ].map((preset) => (
                                <Button
                                  key={preset.label}
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="w-full justify-start font-normal text-xs h-8"
                                  onClick={() => {
                                    field.onChange(preset.date);
                                    setMonth(preset.date);
                                  }}
                                >
                                  {preset.label}
                                </Button>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="flex-1 flex justify-center p-2">
                          <Calendar
                            mode="single"
                            selected={field.value || undefined}
                            onSelect={field.onChange}
                            month={month}
                            onMonthChange={setMonth}
                            disabled={(date) =>
                              date < new Date(new Date().setHours(0, 0, 0, 0))
                            }
                            className="p-0"
                          />
                        </div>
                      </div>
                    </div>
                    {field.value && (
                      <p className="text-xs text-blue-600 mt-2 text-center">
                        Vence: {format(field.value, "PPP")}
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <SheetFooter className="flex-row gap-2 px-0 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
                disabled={isPending}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending} className="flex-1">
                {isPending ? "Procesando..." : "Confirmar"}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
