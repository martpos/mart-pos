"use client";

import { Badge } from "@/components/ui/badge";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createClient } from "@/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconHistory } from "@tabler/icons-react";
import { Copy, FileSearch, Loader2, MoreVertical, X } from "lucide-react";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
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
  storeId,
}: {
  sessionId: string;
  cashRegisterName: string;
  requirePin: boolean;
  storeId: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSalesOpen, setIsSalesOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [loadingSales, setLoadingSales] = useState(false);
  const [sales, setSales] = useState<any[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { closingCash: "", pin: "" },
  });

  async function fetchRecentSales() {
    try {
      setLoadingSales(true);
      const supabase = createClient();
      const { data, error } = await supabase.rpc("get_recent_sales", {
        p_store_id: storeId,
      });

      if (error) {
        toast.error("Error al obtener ventas recientes");
        setSales([]);
      } else {
        setSales(data || []);
      }
    } catch (err: any) {
      toast.error(`Error al conectar con el servidor. ${err.message}`);
    } finally {
      setLoadingSales(false);
    }
  }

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
      } catch (error: any) {
        toast.error(error.message || "No se pudo cerrar la caja.");
      }
    });
  };

  return (
    <>
      <ButtonGroup aria-label="Button group">
        {/* Ventas recientes: solo icono en mobile, texto+icon en md+ */}
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setIsSalesOpen(true);
            fetchRecentSales();
          }}
        >
          <span className="hidden lg:inline">Ventas recientes</span>
          <IconHistory className="h-4 w-4 lg:ml-2" />
        </Button>

        {/* Cerrar caja: solo icono en mobile, texto+icon en md+ */}
        <Button size="sm" onClick={() => setIsOpen(true)} variant="outline">
          <span className="hidden lg:inline">Cerrar caja</span>
          <X className="h-4 w-4 lg:ml-2" />
        </Button>
      </ButtonGroup>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cerrar sesión de caja</DialogTitle>
            <DialogDescription>
              Ingresa el monto final antes de cerrar la caja{" "}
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

      <Dialog open={isSalesOpen} onOpenChange={setIsSalesOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Ventas recientes del día</DialogTitle>
            <DialogDescription>
              Aquí puedes ver las últimas ventas realizadas hoy.
            </DialogDescription>
          </DialogHeader>

          {loadingSales ? (
            <div className="flex justify-center items-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : sales.length === 0 ? (
            <p className="text-center text-muted-foreground py-6">
              No hay ventas registradas hoy.
            </p>
          ) : (
            <div className="rounded-lg border max-h-[50dvh]! overflow-y-auto overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID Venta</TableHead>
                    <TableHead>Empleado</TableHead>
                    <TableHead>Método</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Hora</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {sales.map((sale) => (
                    <TableRow key={sale.sale_id}>
                      <TableCell className="text-xs font-mono truncate max-w-[100px]">
                        {sale.sale_id}
                      </TableCell>

                      <TableCell>{sale.employee_name}</TableCell>
                      <TableCell>{sale.payment_method}</TableCell>
                      <TableCell>${Number(sale.total).toFixed(2)}</TableCell>

                      <TableCell>
                        {new Date(sale.paid_at).toLocaleTimeString("es-CO", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </TableCell>

                      <TableCell>
                        <StatusBadge status={sale.status} />
                      </TableCell>

                      {/* ACCIONES */}
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            {/* VER FACTURA */}
                            <DropdownMenuItem asChild>
                              <Link
                                href={`/search-invoice?invoiceId=${sale.sale_id}&autoSearch=on`}
                                className="flex items-center gap-2"
                              >
                                <FileSearch className="h-4 w-4" />
                                Ver factura
                              </Link>
                            </DropdownMenuItem>

                            {/* COPIAR ID */}
                            <DropdownMenuItem
                              onClick={() => {
                                navigator.clipboard.writeText(sale.sale_id);
                                toast.success("ID copiado al portapapeles");
                              }}
                              className="flex items-center gap-2 cursor-pointer"
                            >
                              <Copy className="h-4 w-4" />
                              Copiar ID
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSalesOpen(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    completed: "bg-green-100 text-green-800",
    pending: "bg-yellow-100 text-yellow-800",
    canceled: "bg-red-100 text-red-800",
  };
  const color = colors[status?.toLowerCase()] || "bg-gray-100 text-gray-800";
  return (
    <Badge className={color} variant="secondary">
      {status}
    </Badge>
  );
}
