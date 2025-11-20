"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Switch } from "@/components/ui/switch";
import { createClient } from "@/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useTranslation } from "react-i18next";

const schema = z.object({
  full_name: z.string().min(2, "Nombre requerido"),
  phone_number: z.string().optional(),
  second_phone_number: z.string().optional(),
  requieres_pin_cash_register: z.boolean(),
});

export function EditEmployeeDialog({
  employee,
  open,
  onOpenChange,
}: {
  employee: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation("store-employees");
  const supabase = createClient();
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: employee.full_name,
      phone_number: employee.phone_number ?? "",
      second_phone_number: employee.second_phone_number ?? "",
      requieres_pin_cash_register:
        employee.requieres_pin_cash_register ?? false,
    },
  });

  const onSubmit = (values: z.infer<typeof schema>) => {
    startTransition(async () => {
      const { error } = await supabase.rpc("update_employee_data", {
        p_employee_id: employee.id,
        p_full_name: values.full_name,
        p_phone: values.phone_number,
        p_second_phone: values.second_phone_number,
        p_requieres_pin: values.requieres_pin_cash_register,
      });

      if (error) {
        toast.error(t("edit_dialog.error"), {
          description: error.message,
        });
      } else {
        toast.success(t("edit_dialog.success"));
        onOpenChange(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("edit_dialog.title")}</DialogTitle>
          <DialogDescription>{t("edit_dialog.description")}</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5 mt-3"
          >
            {/* Full Name */}
            <FormField
              control={form.control}
              name="full_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("edit_dialog.fields.full_name_label")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t(
                        "edit_dialog.fields.full_name_placeholder"
                      )}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Phone */}
            <FormField
              control={form.control}
              name="phone_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("edit_dialog.fields.phone_label")}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("edit_dialog.fields.phone_placeholder")}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Second Phone */}
            <FormField
              control={form.control}
              name="second_phone_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("edit_dialog.fields.phone2_label")}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("edit_dialog.fields.phone2_placeholder")}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Requires PIN */}
            <FormField
              control={form.control}
              name="requieres_pin_cash_register"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>
                      {t("edit_dialog.fields.requires_pin_label")}
                    </FormLabel>
                    <p className="text-sm text-muted-foreground">
                      {t("edit_dialog.fields.requires_pin_description")}
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Role section */}
            <div className="rounded-md bg-muted/30 p-3 text-sm">
              <p>
                <span className="font-medium">
                  {t("edit_dialog.role_section.current_role")}
                </span>{" "}
                {employee.role}
              </p>

              <p className="text-muted-foreground">
                {employee.role === "owner"
                  ? t("edit_dialog.role_section.owner")
                  : employee.role === "admin"
                    ? t("edit_dialog.role_section.admin")
                    : t("edit_dialog.role_section.cashier")}
              </p>
            </div>

            {/* Submit button */}
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending
                ? t("edit_dialog.button_saving")
                : t("edit_dialog.button_save")}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
