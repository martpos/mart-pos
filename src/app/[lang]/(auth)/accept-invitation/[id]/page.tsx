"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { acceptEmployeeInvitationAction } from "@features/employees";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/common/icons";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

export default function AcceptInvitationPage() {
  const { t } = useTranslation("accept-invitation");
  const router = useRouter();
  const params = useParams();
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

      const supabase = createClient();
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

      const message = result?.error?.message as string | undefined;
      if (message === "INVITATION_NOT_FOUND_OR_ALREADY_ACCEPTED") {
        setStatus("error");
        toast.error(t("toasts.invalid.title"), {
          description: t("toasts.invalid.description"),
        });
        return;
      }
      if (message === "EMAIL_MISMATCH") {
        setStatus("error");
        toast.error(t("toasts.invalid.title"), {
          description: t("toasts.emailMismatch.description"),
        });
        return;
      }

      setStatus("success");
      toast.success(t("toasts.success.title"), {
        description: t("toasts.success.description"),
      });
      router.replace(`/${lang}/store/dashboard`);
    }

    run();

    return () => {
      mounted = false;
    };
  }, [employeeId, lang, router, t]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md border-border/60">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2">
            <Icons.logo className="h-6 w-auto" />
            <Icons.logotipo className="h-4 w-auto" />
          </div>
          <CardTitle className="text-lg">
            {t("card.title")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          {status === "checking" && <p>{t("status.checking")}</p>}
          {status === "accepting" && <p>{t("status.accepting")}</p>}
          {status === "success" && (
            <p>{t("status.success")}</p>
          )}
          {status === "error" && (
            <div className="space-y-3">
              <p>{t("status.error")}</p>
              <Button
                variant="outline"
                onClick={() => router.replace(`/${lang}/login`)}
              >
                {t("actions.goToLogin")}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
