"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { acceptEmployeeInvitationAction } from "@/pos/actions/accept-employee-invitation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/icons";
import { toast } from "sonner";

export default function AcceptInvitationPage() {
  const router = useRouter();
  const params = useParams();
  const supabase = createClient();
  const [status, setStatus] = useState<
    "checking" | "accepting" | "success" | "error"
  >("checking");

  const employeeId = Array.isArray(params?.id)
    ? params?.id[0]
    : (params?.id as string | undefined);
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string | undefined) || "es";

  const hasAcceptedRef = useRef(false);

  useEffect(() => {
    if (hasAcceptedRef.current) return;
    hasAcceptedRef.current = true;
    let mounted = true;

    async function run() {
      if (!employeeId) {
        setStatus("error");
        return;
      }

      const { data } = await supabase.auth.getUser();

      if (!data?.user) {
        const next = encodeURIComponent(
          `/${lang}/accept-invitation/${employeeId}`,
        );
        router.replace(`/${lang}/signup?next=${next}`);
        return;
      }

      setStatus("accepting");
      const result = await acceptEmployeeInvitationAction(employeeId);

      console.log(result);

      const message = result?.error?.message as string | undefined;
      if (message === "INVITATION_NOT_FOUND_OR_ALREADY_ACCEPTED") {
        setStatus("error");
        toast.error("Invitación no válida", {
          description:
            "Este enlace ya fue utilizado o no es válido. Solicita un reenvío al administrador.",
        });
        return;
      }
      if (message === "EMAIL_MISMATCH") {
        setStatus("error");
        toast.error("Invitación no válida", {
          description: "El correo no coincide con la invitación.",
        });
        return;
      }

      setStatus("success");
      toast.success("Bienvenido/a al equipo", {
        description: "Tu acceso al POS está listo. Empecemos.",
      });
      router.replace(`/${lang}/store`);
    }

    run();

    return () => {
      mounted = false;
    };
  }, [employeeId, router, supabase]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md border-border/60">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2">
            <Icons.logo className="h-6 w-auto" />
            <Icons.logotipo className="h-4 w-auto" />
          </div>
          <CardTitle className="text-lg">
            Activando tu cuenta de empleado
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          {status === "checking" && <p>Verificando tu sesión…</p>}
          {status === "accepting" && <p>Confirmando la invitación…</p>}
          {status === "success" && (
            <p>Listo. Puedes comenzar a trabajar en el POS.</p>
          )}
          {status === "error" && (
            <div className="space-y-3">
              <p>No pudimos validar esta invitación.</p>
              <Button
                variant="outline"
                onClick={() => router.replace(`/${lang}/login`)}
              >
                Ir a iniciar sesión
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
