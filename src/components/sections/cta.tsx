"use client";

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
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { Input } from "../ui/input";

const formSchema = z.object({
  email: z.string().email("Por favor ingresa un correo electrónico válido"),
});

export default function CtaSection() {
  const { t } = useTranslation(undefined, { keyPrefix: "cta" });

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
      className="bg-card"
    >
      <div className="flex py-5 flex-col w-full sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="*:not-first:mt-2 w-full sm:max-w-lg">
          <Form {...form}>
            <form className="flex flex-col sm:flex-row gap-2">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="w-full sm:flex-1">
                    <FormControl>
                      <Input
                        type="email"
                        placeholder={t("placeholder")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">{t("button")}</Button>
            </form>
          </Form>
        </div>
      </div>
    </Section>
  );
}
