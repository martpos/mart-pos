"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export function BusinessCreateAlertForm() {
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    async function checkBusinessStatus() {
      try {
        const { data, error } = await supabase.rpc(
          "check_user_business_status"
        );

        if (error) {
          console.error(
            "Error verificando el estado del negocio:",
            error.message
          );
          toast.error("Error verificando tu cuenta");
          return;
        }

        // Si no tiene negocio ni es empleado, redirigir
        if (!data?.has_business && !data?.has_employee) {
          router.push("/get-started");
        }
      } catch (err) {
        console.error("Error en checkBusinessStatus:", err);
      }
    }

    checkBusinessStatus();
  }, [supabase, router]);

  return null;
}
