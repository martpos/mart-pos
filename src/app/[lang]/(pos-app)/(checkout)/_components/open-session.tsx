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
import { useTranslation } from "react-i18next";

export default function OpenCashSession({
  cash_register_id,
  requirePin,
}: {
  cash_register_id: string;
  requirePin: boolean;
}) {
  const supabase = createClient();
  const router = useRouter();
  const { t } = useTranslation("checkout", {
    keyPrefix: "open-cash-session",
  });

  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const formSchema = z.object({
    openingCash: z
      .string()
      .min(1, t("validationOpeningCashRequired"))
      .refine((val) => !isNaN(Number(val)) && Number(val) >= 0, {
        message: t("validationOpeningCashNumber"),
      }),
    pin: z.string().min(4, t("validationPinMin")).optional(),
  });

  type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      openingCash: "",
      pin: requirePin ? "" : "0000",
    },
  });

  async function onSubmit(values: FormValues) {
    setErrorMsg("");
    setLoading(true);

    const { error } = await supabase.rpc("open_cash_session", {
      p_cash_register_id: cash_register_id,
      p_opening_cash: Number(values.openingCash),
      p_pin: requirePin ? values.pin : null,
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
              <FormLabel>{t("openingCashLabel")}</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  inputMode="decimal"
                  placeholder={t("openingCashPlaceholder")}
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
                <FormLabel>{t("pinLabel")}</FormLabel>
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
        )}

        {/* Error */}
        {errorMsg && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{t("errorTitle")}</AlertTitle>
            <AlertDescription>{errorMsg}</AlertDescription>
          </Alert>
        )}

        {/* Botón */}
        <Button type="submit" disabled={loading} className="w-full">
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {loading ? t("submitting") : t("submit")}
        </Button>
      </form>
    </Form>
  );
}
