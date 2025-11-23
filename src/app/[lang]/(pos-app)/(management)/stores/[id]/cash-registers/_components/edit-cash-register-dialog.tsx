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
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
} from "@/components/ui/form";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

const formSchema = z.object({
  name: z.string().min(2, "validation_name_required"),
});

export function EditCashRegisterDialog({
  register,
  open,
  onOpenChange,
}: {
  register: { id: string; name: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { t } = useTranslation("store-cash-registers", {
    keyPrefix: "edit-cash-register",
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: register.name,
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setLoading(true);

      const { error } = await supabase.rpc("edit_cash_register", {
        p_cash_register_id: register.id,
        p_name: values.name,
      });

      if (error) throw error;

      router.refresh();
      toast.success(t("toast_success"));
      onOpenChange(false);
    } catch (err) {
      console.log("Error al editar caja:", err);

      toast.error(t("toast_error_title"), {
        description: t("toast_error_description", {
          message: (err as Error).message,
        }),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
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

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t("button_saving") : t("button_save")}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
