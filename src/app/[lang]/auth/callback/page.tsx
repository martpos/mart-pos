"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/common/icons";
import { Button } from "@/components/ui/button";
import { clearPosEmployeeSessionAction } from "@features/employees";
import { clearActiveStoreSessionAction } from "@features/stores";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { createClient } from "@/lib/supabase/client";

function AuthCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const [status, setStatus] = useState<"checking" | "error">("checking");

  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string | undefined) || "es";

  const next = searchParams.get("next") || `/${lang}`;

  useEffect(() => {
    let mounted = true;

    async function run() {
      if (typeof window === "undefined") {
        setStatus("error");
        return;
      }

      const hash = window.location.hash?.replace(/^#/, "") || "";
      const params = new URLSearchParams(hash);
      const access_token = params.get("access_token");
      const refresh_token = params.get("refresh_token");

      if (!access_token || !refresh_token) {
        setStatus("error");
        return;
      }

      const supabase = createClient();

      await clearClientPOSData();
      await Promise.allSettled([
        clearPosEmployeeSessionAction(),
        clearActiveStoreSessionAction(),
      ]);
      await supabase.auth.signOut();

      const { error } = await supabase.auth.setSession({
        access_token,
        refresh_token,
      });

      if (!mounted) return;

      if (error) {
        setStatus("error");
        setTimeout(() => {
          router.replace(`/${lang}`);
        }, 3000);
        return;
      }

      window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
      router.replace(next);
    }

    run();

    return () => {
      mounted = false;
    };
  }, [lang, next, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md border-border/60">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2">
            <Icons.logo className="h-6 w-auto" />
            <Icons.logotipo className="h-4 w-auto" />
          </div>
          <CardTitle className="text-lg">Confirmando acceso</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          {status === "checking" && <p>Validando tu sesión…</p>}
          {status === "error" && (
            <div className="space-y-3">
              <p>No pudimos validar la sesión.</p>
              <Button
                variant="outline"
                onClick={() => router.replace(`/${lang}`)}
              >
                Volver al inicio
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
          <Card className="w-full max-w-md border-border/60">
            <CardHeader className="space-y-2">
              <div className="flex items-center gap-2">
                <Icons.logo className="h-6 w-auto" />
                <Icons.logotipo className="h-4 w-auto" />
              </div>
              <CardTitle className="text-lg">Confirmando acceso</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>Validando tu sesión…</p>
            </CardContent>
          </Card>
        </div>
      }
    >
      <AuthCallbackInner />
    </Suspense>
  );
}
