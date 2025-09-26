"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { IconPlus } from "@tabler/icons-react";

export default function BusinessOnboardingPage() {
  const router = useRouter();
  const supabase = createClient();

  async function handleCreateBusiness() {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("No hay usuario logueado");

      const { error } = await supabase
        .from("business")
        .insert([{ auth_user_id: user.id }])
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
        description: "Creamos tu tienda principal, admin y caja por defecto.",
      });
      router.push("/stores");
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
            Al presionar el botón, se creará automáticamente tu negocio, tu
            tienda principal, un administrador y una caja por defecto.
          </p>
        </div>

        <Button
          onClick={handleCreateBusiness}
          className="w-full flex items-center justify-center"
        >
          <IconPlus className="mr-2 h-4 w-4" />
          Crear mi negocio
        </Button>

        <p className="mt-6 text-center text-xs text-gray-500">
          Una vez creado, podrás configurar datos fiscales de la tienda, cambiar
          el PIN de la caja y registrar tus primeros productos.
        </p>
      </div>
    </div>
  );
}
