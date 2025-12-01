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

const formSchema = z.object({
  employee_name: z.string().min(2, "El nombre del empleado es obligatorio"),
  store_name: z.string().min(2, "El nombre del negocio es obligatorio"),
});

export default function PageGetStarted() {
  const supabase = createClient();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const lang = useCurrentLocale(i18nConfig);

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
      const { data, error } = await supabase.rpc("create_business", {
        p_employee_name: values.employee_name,
        p_store_name: values.store_name,
        p_register_name:
          lang === "en" ? "Cash Register 1" : "Caja Registradora 1",
      });
      if (error) throw error;

      toast.success("Negocio creado con éxito");
      if (next) {
        router.push(decodeURIComponent(next));
        return;
      }
      router.push(`/stores/${data.store_id}`);
    } catch (err: any) {
      toast.error(err.message || "Error al crear el negocio");
      console.log(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 items-center justify-center min-h-screen px-4 py-8">
      <div className="flex justify-center gap-2 ">
        <div className="flex items-center gap-2 font-medium">
          <Icons.logo className="w-auto h-[35px]" />
          <Icons.logotipo className="w-auto h-[20px]" />
        </div>
      </div>
      <div className="max-w-md border border-border/80 rounded-md bg-sidebar p-5 w-full space-y-6">
        <div>
          <h1 className="font-semibold text-center text-lg">
            Configurar tu negocio
          </h1>
          <p className="text-sm text-center text-muted-foreground">
            Completa los datos para crear tu tienda principal, empleado y caja
            inicial.
          </p>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleCreate)}
            className="space-y-5 mt-6"
          >
            <FormField
              control={form.control}
              name="employee_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tu nombre completo</FormLabel>
                  <FormControl>
                    <InputGroup>
                      <InputGroupAddon>
                        <IconUser className="text-muted-foreground" size={16} />
                      </InputGroupAddon>
                      <InputGroupInput
                        placeholder="Ej: Jefferson López"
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
                            Nombre del propietario o responsable principal.
                          </TooltipContent>
                        </Tooltip>
                      </InputGroupAddon>
                    </InputGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="store_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del negocio</FormLabel>
                  <FormControl>
                    <InputGroup>
                      <InputGroupAddon>
                        <IconBuildingStore
                          className="text-muted-foreground"
                          size={16}
                        />
                      </InputGroupAddon>
                      <InputGroupInput
                        placeholder="Ej: Mi Tienda"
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
                            Nombre de tu tienda en la cual operas
                          </TooltipContent>
                        </Tooltip>
                      </InputGroupAddon>
                    </InputGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              size={"lg"}
              type="submit"
              disabled={submitting}
              className="w-full mt-4"
            >
              {submitting ? "Creando..." : "Crear negocio"}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
