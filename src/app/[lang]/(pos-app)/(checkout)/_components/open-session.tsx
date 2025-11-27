"use client";

import { createClient } from "@/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { AlertCircle, Loader2 } from "lucide-react";

// 📌 Esquema de validación con Zod
const formSchema = z.object({
  openingCash: z
    .string()
    .min(1, "Este campo es obligatorio")
    .refine((val) => !isNaN(Number(val)) && Number(val) >= 0, {
      message: "Debe ser un número válido",
    }),
  pin: z
    .string()
    .optional()
    .refine((val) => val === undefined || val.length === 4, {
      message: "El PIN debe tener 4 dígitos",
    }),
});

type FormValues = z.infer<typeof formSchema>;

export default function OpenCashSession({
  cash_register_id,
}: {
  cash_register_id: string;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      openingCash: "",
      pin: "",
    },
  });

  async function onSubmit(values: FormValues) {
    setErrorMsg("");
    setLoading(true);

    const { error } = await supabase.rpc("open_cash_session", {
      p_cash_register_id: cash_register_id,
      p_opening_cash: Number(values.openingCash),
      p_pin: values.pin || null,
    });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    router.refresh();
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6 max-w-sm"
      >
        {/* Efectivo inicial */}
        <FormField
          control={form.control}
          name="openingCash"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Efectivo inicial</FormLabel>
              <FormControl>
                <Input
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* PIN (opcional) */}
        <FormField
          control={form.control}
          name="pin"
          render={({ field }) => (
            <FormItem>
              <FormLabel>PIN (opcional)</FormLabel>
              <FormControl>
                <InputOTP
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
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Error */}
        {errorMsg && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{errorMsg}</AlertDescription>
          </Alert>
        )}

        {/* Botón */}
        <Button type="submit" disabled={loading} className="w-full">
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {loading ? "Abriendo..." : "Abrir Caja"}
        </Button>
      </form>
    </Form>
  );
}
