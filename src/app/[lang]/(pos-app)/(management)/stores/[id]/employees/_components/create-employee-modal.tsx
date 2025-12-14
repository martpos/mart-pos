"use client";

import { useState, useTransition } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { IconLoader } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { inviteEmployeeAction } from "../actions";

// Validation schema
const employeeSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  phone_number: z
    .string()
    .regex(/^\d{7,15}$/, "invalid_phone")
    .optional()
    .or(z.literal("")),
  role: z.enum(["admin", "cashier"]),
});

type EmployeeFormValues = z.infer<typeof employeeSchema>;

export default function CreateEmployeeModal({
  children,
  storeId,
}: {
  children: React.ReactNode;
  storeId: string;
}) {
  const { t } = useTranslation("store-employees");
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      full_name: "",
      email: "",
      phone_number: "",
      role: "cashier",
    },
  });

  async function onSubmit(values: EmployeeFormValues) {
    startTransition(async () => {
      try {
        const result = await inviteEmployeeAction({
          storeId,
          full_name: values.full_name,
          email: values.email,
          role: values.role,
        });

        if (result.type === "error") {
          toast.error(result.message || t("create_employee.messages.error"));
        } else if (result.type === "success") {
          toast.success(
            result.message || t("create_employee.messages.success")
          );
        } else if (result.type === "warning") {
          toast.warning(result.message);
        } else if (result.type === "info") {
          toast.info(result.message);
        }

        setOpen(false);
        form.reset();
      } catch (err: any) {
        console.log(err);
        toast.error(t("create_employee.messages.unexpected_error"));
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* Trigger */}
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("create_employee.title")}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            {t("create_employee.subtitle")}
          </p>
        </DialogHeader>

        {/* Form */}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pt-2"
          >
            {/* Full name */}
            <FormField
              control={form.control}
              name="full_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("create_employee.fields.full_name_label")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t(
                        "create_employee.fields.full_name_placeholder"
                      )}
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("create_employee.fields.email_label")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t(
                        "create_employee.fields.email_placeholder"
                      )}
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Phone (optional) */}
            <FormField
              control={form.control}
              name="phone_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("create_employee.fields.phone_label")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t(
                        "create_employee.fields.phone_placeholder"
                      )}
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Role */}
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("create_employee.fields.role_label")}
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={isPending}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={t(
                            "create_employee.fields.role_placeholder"
                          )}
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="admin">
                        {t("create_employee.fields.role_admin")}
                      </SelectItem>
                      <SelectItem value="cashier">
                        {t("create_employee.fields.role_cashier")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit */}
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending && (
                <IconLoader className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isPending
                ? t("create_employee.button_inviting")
                : t("create_employee.button_create")}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
