"use client";

import { handleLead, leadsAction } from "@/actions/leads.action";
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
import { siteConfig } from "@/lib/config";

const formSchema = z.object({
  email: z.string().email("Por favor ingresa un correo electrónico válido"),
});

export default function CtaSection() {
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
      title="Sé el primero en usar Mart POS"
      subtitle="Únete ahora y recibe acceso exclusivo a funciones beta."
      description="Al unirte, recibirás acceso anticipado y consejos exclusivos para mejorar la gestión de tu tienda."
      className="bg-primary/5 py-5"
    >
      <div className="flex py-5 flex-col w-full sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="*:not-first:mt-2">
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
                  console.log("Sending welcome email to:", values.email);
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
                  toast.success(
                    "¡Te has unido a la lista de espera con éxito!"
                  );
                  form.reset();
                  setIsLoading(false);
                  return;
                }

                if (response?.error?.code === "23505") {
                  toast.success("Ya estás en la lista de espera.");
                  setIsLoading(false);
                  return;
                }

                toast.error("Ocurrió un error al unirte a la lista de espera.");
                setIsLoading(false);
              })}
              className="flex gap-2"
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        className="flex-1 border-1 border-neutral-400 bg-white dark:bg-white shadow-none"
                        placeholder="Tu correo electrónico"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                onClick={() => handleLead(1)}
                disabled={isLoading}
                type="submit"
              >
                {isLoading ? "Uniendo..." : "Acceso exclusivo"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </Section>
  );
}
