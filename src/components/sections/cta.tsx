"use client";

import { leadsAction } from "@/actions/leads.action";
import Section from "@/components/section";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Input } from "../ui/input";
import { useTranslation } from "react-i18next";
import { siteConfig } from "@/lib/site-config/site-config-en";

const formSchema = z.object({
  email: z.string().email("Por favor ingresa un correo electrónico válido"),
});

export default function CtaSection() {
  const { t } = useTranslation(undefined, { keyPrefix: "cta" });
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  return (
    <Section
      id="cta"
      title={t("title")}
      subtitle={t("subtitle")}
      description={t("description")}
      className="bg-primary/5 py-5"
    >
      <div className="flex py-5 flex-col w-full sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="*:not-first:mt-2 w-full sm:max-w-lg">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(async (values) => {
                setIsLoading(true);

                const parsed = formSchema.safeParse(values);
                if (!parsed.success) {
                  toast.error(parsed.error.errors[0].message);
                  setIsLoading(false);
                  return;
                }

                const response = await leadsAction(values.email);

                if (response?.data) {
                  try {
                    await fetch(`${siteConfig.url}/es/api/send-welcome`, {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                      },
                      body: JSON.stringify({ email: values.email }),
                    });
                  } catch (error) {
                    console.error("Error sending welcome email:", error);
                  }
                  toast.success(t("successMessage"));
                  form.reset();
                  setIsLoading(false);
                  return;
                }

                if (response?.error?.code === "23505") {
                  toast.success(t("alreadyRegistered"));
                  setIsLoading(false);
                  return;
                }

                toast.error(t("errorMessage"));
                setIsLoading(false);
              })}
              className="flex flex-col sm:flex-row gap-2"
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="w-full sm:flex-1">
                    <FormControl>
                      <Input
                        type="email"
                        className="bg-background shadow-none border-1 border-neutral-300"
                        placeholder={t("placeholder")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button disabled={isLoading} type="submit">
                {isLoading ? t("loading") : t("button")}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </Section>
  );
}
