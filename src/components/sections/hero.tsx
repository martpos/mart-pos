"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ArrowRightIcon, Loader } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AnimatedShinyText } from "../magicui/animated-shiny-text";
import { leadsAction } from "@/actions/leads.action";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { siteConfig } from "@/lib/config";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { LineShadowText } from "../magicui/line-shadow-text";
import { Input } from "../ui/input";

const formSchema = z.object({
  email: z.string().email("Por favor ingresa un correo electrónico válido"),
});

const ease = [0.16, 1, 0.3, 1];

function HeroTitles() {
  return (
    <div className="flex w-full max-w-3xl flex-col space-y-4 overflow-hidden">
      <motion.h1
        className="text-4xl text-left font-black leading-tight text-foreground sm:text-5xl md:text-6xl"
        initial={{ filter: "blur(10px)", opacity: 0, y: 50 }}
        animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
        transition={{ duration: 1, ease, staggerChildren: 0.2 }}
      >
        {["Control total de tu tienda.", "Sin complicaciones."].map((text, index) => {
          const parts = text.includes("minutos") ? text.split("minutos") : [text];
          return (
            <motion.span
              key={index}
              className="inline-block text-balance font-semibold"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: index * 0.2,
                ease,
              }}
            >
              {parts.length > 1 ? (
                <>
                  {parts[0]}
                  <LineShadowText>minutos</LineShadowText>
                  {parts[1]}
                </>
              ) : (
                text
              )}
            </motion.span>
          );
        })}
      </motion.h1>
      <motion.p
        className="max-w-2xl text-left text-lg leading-7 text-muted-foreground sm:text-xl sm:leading-9 text-balance"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: 0.6,
          duration: 0.8,
          ease,
        }}
      >
        Mart POS centraliza todo: ventas, productos e inventario. Gestiona tu tienda desde donde estés y sin enredos.
      </motion.p>
    </div>
  );
}

function HeroCTA() {
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });
  return (
    <div className="flex w-full max-w-5xl flex-col ">
      <motion.div
        className="mt-6 flex w-full sm:flex-row sm:space-x-4 sm:space-y-0"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.8, ease }}
      >
        <div className="flex flex-col w-full sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
          <div className="w-full *:not-first:mt-2">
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
                    toast.success("¡Te has unido a la lista de espera con éxito!");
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
                className="flex max-md:flex-col w-full gap-2"
              >
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          className="lg:min-w-sm bg-muted shadow-none border-1 border-neutral-300"
                          placeholder="Tu correo aquí"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button disabled={isLoading} type="submit">
                  {isLoading ? "Uniendo..." : "Probar Mart POS"}
                  {!isLoading && <ArrowRightIcon />}
                  {isLoading && <Loader className="animate-spin" />}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </motion.div>
      <motion.p
        className="mt-5 max-w-md text-sm text-muted-foreground"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.8 }}
      >
        ¡Acceso anticipado y promociones exclusivas si te registras ahora!
      </motion.p>
    </div>
  );
}

function HeroImage() {
  return (
    <motion.div
      className="relative mx-auto flex w-full px-10 items-center justify-center"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 1, ease }}
    >
      <Image
        alt="Panel de control"
        className="mt-16 border rounded-lg"
        width={1203}
        height={753}
        src={`/pos.png`}
      />
    </motion.div>
  );
}

export default function Hero2() {
  return (
    <section id="hero">
      <div className="relative flex w-full flex-col px-4 md:px-22 pt-32 sm:pt-24 md:pt-32">
        <HeroTitles />
        <HeroCTA />
        <HeroImage />
        <div className="pointer-events-none absolute inset-x-0 -bottom-12 h-1/5 bg-gradient-to-t from-background via-background to-transparent lg:h-1/5"></div>
      </div>
    </section>
  );
}