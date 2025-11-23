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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

const schema = z.object({
  name: z.string().min(2, "validation_name_required"),
  pin: z.string().length(4, "validation_pin_length"),
});

export function CreateCashRegisterDialog({
  storeId,
  children,
}: {
  storeId: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const { t } = useTranslation("store-cash-registers", {
    keyPrefix: "create-cash-register",
  });

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      pin: "",
    },
  });

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { isSubmitting },
  } = form;

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      const { error } = await supabase.rpc("create_cash_register", {
        p_store_id: storeId,
        p_name: values.name,
        p_pin: values.pin,
      });

      if (error) throw error;

      toast.success(t("toast_success"));
      setOpen(false);
      reset();
      router.refresh();
    } catch (err) {
      toast.error(t("toast_error_title"), {
        description: t("toast_error_description", {
          message: (err as Error).message,
        }),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-2">
            {/* Nombre */}
            <FormField
              control={control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("label_name")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("placeholder_name")} {...field} />
                  </FormControl>
                  <FormMessage>
                    {form.formState.errors.name &&
                      t(form.formState.errors.name.message!)}
                  </FormMessage>
                </FormItem>
              )}
            />

            {/* PIN */}
            <FormField
              control={control}
              name="pin"
              render={({ field }) => (
                <FormItem className="text-center">
                  <FormLabel>{t("label_pin")}</FormLabel>

                  <div className="flex justify-start mt-2">
                    <InputOTP
                      maxLength={4}
                      value={field.value}
                      onChange={(val) =>
                        setValue("pin", val, { shouldValidate: true })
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

                  <FormMessage className="mt-2 text-center">
                    {form.formState.errors.pin &&
                      t(form.formState.errors.pin.message!)}
                  </FormMessage>
                </FormItem>
              )}
            />

            {/* Botón */}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? t("button_creating") : t("button_save")}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
