"use client";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { createClient } from "@/lib/supabase/client";
import { clearPosEmployeeSessionAction } from "@features/employees";
import { clearActiveStoreSessionAction } from "@features/stores";
import { Loader2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

export function LogoutSessionButton() {
  const { t } = useTranslation("app-general-settings");
  const { t: tCommon } = useTranslation("app-common");
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const params = useParams<{ lang: string }>();
  const lang = params?.lang ?? "es";

  const handleLogout = async () => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const supabase = createClient();

      await clearClientPOSData();
      await Promise.allSettled([
        clearPosEmployeeSessionAction(),
        clearActiveStoreSessionAction(),
      ]);

      await supabase.auth.signOut();

      toast.success(t("logout.success"));
      setOpen(false);
      router.replace(`/${lang}`);
      router.refresh();
    } catch (error) {
      console.error("Error signing out:", error);
      toast.error(t("logout.error"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={(value) => !isLoading && setOpen(value)}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("logout.loading")}
            </>
          ) : (
            t("logout.action")
          )}
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("logout.confirmTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("logout.confirmDescription")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>
            {tCommon("actions.cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={(event) => {
              event.preventDefault();
              void handleLogout();
            }}
            disabled={isLoading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("logout.loading")}
              </>
            ) : (
              t("logout.action")
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
