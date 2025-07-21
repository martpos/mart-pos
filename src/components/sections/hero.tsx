"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { ArrowRightIcon, Loader } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AnimatedShinyText } from "../magicui/animated-shiny-text";

import { handleLead, leadsAction } from "@/actions/leads.action";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { LineShadowText } from "../magicui/line-shadow-text";
import { Input } from "../ui/input";
import { siteConfig } from "@/lib/config";

const formSchema = z.object({
  email: z.string().email("Por favor ingresa un correo electrónico válido"),
});

const ease = [0.16, 1, 0.3, 1];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function HeroPill() {
  return (
    <div className="z-10 flex items-center justify-center">
      <div
        className={cn(
          "group rounded-full border border-black/5 bg-neutral-100 text-sm text-white transition-all ease-in hover:cursor-pointer hover:bg-neutral-200 dark:border-white/5 dark:bg-neutral-900 dark:hover:bg-neutral-800"
        )}
      >
        <AnimatedShinyText className="inline-flex items-center justify-center py-1 px-4 transition ease-out hover:text-neutral-600 hover:duration-300 hover:dark:text-neutral-400">
          <Link href="/blog/introducing-mart-pos">Presentamos Mart POS</Link>

          <ArrowRightIcon className="ml-1 size-3 transition-transform duration-300 ease-in-out group-hover:translate-x-0.5" />
        </AnimatedShinyText>
      </div>
    </div>
  );
}

function HeroTitles() {
  return (
    <div className="flex w-full max-w-3xl flex-col space-y-4 overflow-hidden">
      <motion.h1
        className="text-4xl text-left font-black leading-tight text-foreground sm:text-5xl md:text-6xl"
        initial={{ filter: "blur(10px)", opacity: 0, y: 50 }}
        animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
        transition={{
          duration: 1,
          ease,
          staggerChildren: 0.2,
        }}
      >
        {["Tu tienda bajo control.", "En minutos."].map((text, index) => {
          // Si la frase contiene "rápido", reemplázala por una versión con <span>
          const parts = text.includes("minutos")
            ? text.split("minutos")
            : [text];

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
        Mart POS te ayuda a vender mas y trabajar menos. LLeva tus ventas,
        productos e inventario desde cualquier lugar.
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

                  toast.error(
                    "Ocurrió un error al unirte a la lista de espera."
                  );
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
                          placeholder="Ingresa tu correo electrónico"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button
                  onClick={() => handleLead(1)}
                  disabled={isLoading}
                  type="submit"
                >
                  {isLoading ? "Uniendo..." : "Quiero probarlo ahora"}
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
        Beneficios exclusivos para los primeros en registrarse.
      </motion.p>
    </div>
  );
}

function HeroImage() {
  return (
    <motion.div
      className="relative mx-auto flex w-full px-10  items-center justify-center"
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
        {/* <HeroPill /> */}
        <HeroTitles />
        <HeroCTA />
        <HeroImage />
        <div className="pointer-events-none absolute inset-x-0 -bottom-12 h-1/5 bg-gradient-to-t from-background via-background to-transparent lg:h-1/5"></div>
      </div>
    </section>
  );
}
