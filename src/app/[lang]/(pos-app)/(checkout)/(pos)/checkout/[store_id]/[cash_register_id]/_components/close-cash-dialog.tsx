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
import {
  IconCopy,
  IconFileSearch,
  IconLoader,
  IconMenu,
  IconX,
} from "@tabler/icons-react";
import { useEffect, useState, useTransition } from "react";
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
import { useTranslation } from "react-i18next";
import { getError } from "@/lib/errors";
import { useSearchParams } from "next/navigation";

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
  const { t, i18n } = useTranslation("checkout", { keyPrefix: "closeCash" });
  const lang = i18n.language;
  const [isOpen, setIsOpen] = useState(false);
  const [isSalesOpen, setIsSalesOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [loadingSales, setLoadingSales] = useState(false);
  const [sales, setSales] = useState<any[]>([]);
  const searchParams = useSearchParams();
  const closedCashParam = searchParams.get("closedCash");

  const formSchema = z.object({
    closingCash: z
      .string()
      .min(1, t("closingCashRequired"))
      .refine((val) => Number(val) >= 0, t("closingCashPositive")),
    pin: z.string().min(4, t("pinMin")).optional(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { closingCash: "", pin: requirePin ? "" : "0000" },
  });

  useEffect(() => {
    if (closedCashParam) {
      setIsOpen(true);
    }
  }, [closedCashParam]);

  /* -------------------------------------------------------
     1. FETCH RECENT SALES (USA getError)
  ------------------------------------------------------- */
  async function fetchRecentSales() {
    try {
      setLoadingSales(true);
      const supabase = createClient();

      const { data, error } = await supabase.rpc("get_recent_sales", {
        p_store_id: storeId,
      });

      if (error) {
        const err = getError(error.message, lang);
        toast.error(err.title, { description: err.detail });
        setSales([]);
      } else {
        setSales(data || []);
      }
    } catch (err: any) {
      toast.error(t("fetchServerError"), {
        description: err.message,
      });
    } finally {
      setLoadingSales(false);
    }
  }

  /* -------------------------------------------------------
     2. CLOSE CASH SESSION (USA getError)
  ------------------------------------------------------- */
  const handleCloseCash = (values: z.infer<typeof formSchema>) => {
    startTransition(async () => {
      try {
        await closeCashSessionAction({
          sessionId,
          closingCash: Number(values.closingCash),
          pin: requirePin ? values.pin : null,
        });

        toast.success(t("success"));
        setIsOpen(false);
        form.reset();
      } catch (error: any) {
        const err = getError(error.message, lang);
        toast.error(err.title, { description: err.detail });
      }
    });
  };

  return (
    <>
      {/* --- BUTTON GROUP --- */}
      <ButtonGroup aria-label="Button group">
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setIsSalesOpen(true);
            fetchRecentSales();
          }}
        >
          <span className="hidden lg:inline">{t("recentSales")}</span>
          <IconHistory className="h-4 w-4 lg:ml-2" />
        </Button>

        <Button size="sm" onClick={() => setIsOpen(true)} variant="outline">
          <span className="hidden lg:inline">{t("closeCash")}</span>
          <IconX className="h-4 w-4 lg:ml-2" />
        </Button>
      </ButtonGroup>

      {/* --- CLOSE CASH DIALOG --- */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("dialogTitle")}</DialogTitle>
            <DialogDescription>
              {t("dialogDescription1")} <b>{cashRegisterName}</b>.{" "}
              {t("dialogDescription2")}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleCloseCash)}
              className="space-y-4 mt-3"
            >
              {/* FINAL CASH */}
              <FormField
                control={form.control}
                name="closingCash"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("closingCashLabel")}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder={t("closingCashPlaceholder")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* PIN FIELD */}
              {requirePin && (
                <FormField
                  control={form.control}
                  name="pin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("pinLabel")}</FormLabel>
                      <p className="text-xs text-muted-foreground mb-2">
                        {t("pinDescription")}
                      </p>

                      <div className="flex justify-start">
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

              {/* FOOTER BUTTONS */}
              <DialogFooter className="pt-2">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isPending}
                >
                  {t("cancel")}
                </Button>

                <Button
                  type="submit"
                  disabled={isPending}
                  className="bg-destructive text-destructive-foreground"
                >
                  {isPending ? t("closing") : t("confirmClose")}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* ----------------------------------------------------
          RECENT SALES DIALOG 
      ---------------------------------------------------- */}
      <Dialog open={isSalesOpen} onOpenChange={setIsSalesOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{t("recentSalesTitle")}</DialogTitle>
            <DialogDescription>{t("recentSalesDescription")}</DialogDescription>
          </DialogHeader>

          {loadingSales ? (
            <div className="flex justify-center items-center py-10">
              <IconLoader className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : sales.length === 0 ? (
            <p className="text-center text-muted-foreground py-6">
              {t("noSales")}
            </p>
          ) : (
            <RecentSalesTable sales={sales} />
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSalesOpen(false)}>
              {t("close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function RecentSalesTable({ sales }: { sales: any[] }) {
  const { t } = useTranslation("checkout", { keyPrefix: "closeCash" });

  return (
    <div className="rounded-lg border max-h-[50dvh]! overflow-y-auto overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("saleId")}</TableHead>
            <TableHead>{t("employee")}</TableHead>
            <TableHead>{t("method")}</TableHead>
            <TableHead>{t("total")}</TableHead>
            <TableHead>{t("time")}</TableHead>
            <TableHead>{t("status")}</TableHead>
            <TableHead className="text-right">{t("actions")}</TableHead>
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
              <TableCell>${Number(sale.total).toLocaleString()}</TableCell>

              <TableCell>
                {new Date(sale.paid_at).toLocaleTimeString("es-CO", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </TableCell>

              <TableCell>
                <StatusBadge status={sale.status} />
              </TableCell>

              <TableCell className="text-right">
                <RowMenu saleId={sale.sale_id} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function RowMenu({ saleId }: { saleId: string }) {
  const { t } = useTranslation("checkout", { keyPrefix: "closeCash" });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <IconMenu className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link
            href={`/search-invoice?invoiceId=${saleId}&autoSearch=on`}
            className="flex items-center gap-2"
          >
            <IconFileSearch className="h-4 w-4" />
            {t("viewInvoice")}
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => {
            navigator.clipboard.writeText(saleId);
            toast.success(t("copied"));
          }}
          className="flex items-center gap-2 cursor-pointer"
        >
          <IconCopy className="h-4 w-4" />
          {t("copyId")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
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
