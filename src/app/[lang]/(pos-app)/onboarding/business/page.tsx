"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import COUNTRIES_DATA from "@/lib/countries.json";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";

const formSchema = z.object({
  name: z.string().min(2, {
    message: "El nombre debe tener al menos 2 caracteres.",
  }),
});

export default function BusinessOnboardingPage() {
  const router = useRouter();
  const supabase = createClient();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "" },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const geoRes = await fetch("/en/api/geo");
      const geo = await geoRes.json();
      const countryCode = geo.country;

      let currency = "USD";
      const countryObj = COUNTRIES_DATA.find((c) => c.cca2 === countryCode);
      if (countryObj?.currencies) {
        const firstCurrency = Object.keys(countryObj.currencies)[0];
        currency = firstCurrency;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("No hay usuario logueado");

      const { error } = await supabase
        .from("business")
        .insert([
          {
            name: values.name,
            currency_code: currency,
            auth_user_id: user.id,
          },
        ])
        .select()
        .single();

      if (error) {
        toast.error("No pudimos crear tu negocio", {
          description: error.message,
        });
        router.refresh();
        return;
      }

      toast.success("¡Tu negocio está listo!", {
        description: "Ahora puedes empezar a configurarlo.",
      });
      router.push("/dashboard");
    } catch (err: any) {
      console.error(err);
      toast.error("Hubo un problema al crear el negocio");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center">
          <div className="absolute top-[10px] left-[10px] flex items-center space-x-2">
            <Icons.logo className="h-10 w-auto" />
            <Icons.logotipo className="h-6 w-auto" />
          </div>
          <h1 className="mt-6 text-center text-2xl font-bold text-gray-900">
            Configura tu primer negocio
          </h1>
          <p className="mt-2 text-center text-sm text-gray-600">
            Este es el primer paso para tomar el control de tu negocio: gestiona
            ventas, empleados e inventario en un solo lugar.
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre de tu negocio</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ej. Minimercado San José"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="w-full flex items-center justify-center"
              >
                {form.formState.isSubmitting ? (
                  <>
                    <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                    Creando negocio...
                  </>
                ) : (
                  "Crear mi negocio"
                )}
              </Button>
            </form>
          </Form>
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          Una vez creado, podrás configurar empleados, productos y tu caja
          registradora para empezar a vender.
        </p>
      </div>
    </div>
  );
}
