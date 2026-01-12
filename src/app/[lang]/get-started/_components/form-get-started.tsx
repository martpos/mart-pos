"use client";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

import { Icons } from "@/components/icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import i18nConfig from "@/i18n-config";
import {
  IconBuildingStore,
  IconInfoCircle,
  IconUser,
} from "@tabler/icons-react";

import { useCurrentLocale } from "next-i18n-router/client";
import { useTranslation } from "react-i18next";
import { useOnboardingStore } from "@/hooks/use-onboarding";
import { useOnboardingStep } from "@/hooks/use-onboarding-step";

export function FormGetStarted({
  country,
  currency,
}: {
  country: string;
  currency: string;
}) {
  const { t } = useTranslation("get-started");

  const supabase = createClient();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const searchParams = useSearchParams();
  const next = searchParams.get("callback");
  const lang = useCurrentLocale(i18nConfig);
  const { resetOnboarding } = useOnboardingStore();
  const { completeStep } = useOnboardingStep("create_business");

  const formSchema = z.object({
    employee_name: z.string().min(2, t("form.employeeNameRequired")),
    store_name: z.string().min(2, t("form.storeNameRequired")),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      employee_name: "",
      store_name: "",
    },
  });

  async function handleCreate(values: z.infer<typeof formSchema>) {
    try {
      setSubmitting(true);
      resetOnboarding();

      const { data, error } = await supabase.rpc("create_business", {
        p_employee_name: values.employee_name,
        p_store_name: values.store_name,
        p_register_name:
          lang === "en" ? "Cash Register 1" : "Caja Registradora 1",
        p_country: country,
        p_currency_code: currency,
      });

      if (error) throw error;

      completeStep();

      toast.success(t("messages.success"));

      if (next) {
        router.push(decodeURIComponent(next));
        return;
      }

      router.push(`/stores/${data.store_id}`);
    } catch (err: any) {
      toast.error(t("messages.error"));
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 items-center justify-center min-h-screen px-4 py-8">
      <div className="flex justify-center gap-2">
        <div className="flex items-center gap-2 font-medium">
          <Icons.logo className="w-auto h-[35px]" />
          <Icons.logotipo className="w-auto h-[20px]" />
        </div>
      </div>

      <div className="max-w-md border border-border/80 rounded-md bg-sidebar p-5 w-full space-y-6">
        <div>
          <h1 className="font-semibold text-center text-lg">{t("title")}</h1>
          <p className="text-sm text-center text-muted-foreground">
            {t("subtitle")}
          </p>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleCreate)}
            className="space-y-5 mt-6"
          >
            {/* EMPLOYEE NAME */}
            <FormField
              control={form.control}
              name="employee_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("form.employeeNameLabel")}</FormLabel>
                  <FormControl>
                    <InputGroup>
                      <InputGroupAddon>
                        <IconUser className="text-muted-foreground" size={16} />
                      </InputGroupAddon>

                      <InputGroupInput
                        placeholder={t("form.employeeNamePlaceholder")}
                        disabled={submitting}
                        {...field}
                      />

                      <InputGroupAddon align="inline-end">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <InputGroupButton
                              variant="ghost"
                              size="icon-xs"
                              className="rounded-full"
                            >
                              <IconInfoCircle size={14} />
                            </InputGroupButton>
                          </TooltipTrigger>
                          <TooltipContent>
                            {t("form.employeeNameTooltip")}
                          </TooltipContent>
                        </Tooltip>
                      </InputGroupAddon>
                    </InputGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* STORE NAME */}
            <FormField
              control={form.control}
              name="store_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("form.storeNameLabel")}</FormLabel>
                  <FormControl>
                    <InputGroup>
                      <InputGroupAddon>
                        <IconBuildingStore
                          className="text-muted-foreground"
                          size={16}
                        />
                      </InputGroupAddon>

                      <InputGroupInput
                        placeholder={t("form.storeNamePlaceholder")}
                        disabled={submitting}
                        {...field}
                      />

                      <InputGroupAddon align="inline-end">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <InputGroupButton
                              variant="ghost"
                              size="icon-xs"
                              className="rounded-full"
                            >
                              <IconInfoCircle size={14} />
                            </InputGroupButton>
                          </TooltipTrigger>
                          <TooltipContent>
                            {t("form.storeNameTooltip")}
                          </TooltipContent>
                        </Tooltip>
                      </InputGroupAddon>
                    </InputGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* SUBMIT BUTTON */}
            <Button
              size="lg"
              type="submit"
              disabled={submitting}
              className="w-full mt-4"
            >
              {submitting ? t("buttonSubmitting") : t("buttonSubmit")}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
