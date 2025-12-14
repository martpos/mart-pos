"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Badge } from "@/components/ui/badge";
import { IconLoader } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";

interface DesactiveStoreFormCardProps {
  store: {
    id: string;
    name: string;
    is_active: boolean;
  };
}

export default function DesactiveStoreFormCard({
  store,
}: DesactiveStoreFormCardProps) {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [isActive, setIsActive] = useState(store.is_active);
  const { refresh } = useRouter();

  const { t } = useTranslation("store-settings", {
    keyPrefix: "desactive-store-card",
  });

  const handleToggle = async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc("toggle_store_active", {
      p_store_id: store.id,
      p_active: !isActive,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setIsActive(data.is_active);

    toast.success(
      data.is_active ? t("toast_activated") : t("toast_deactivated")
    );

    refresh();
  };

  return (
    <Card className="border border-red-500/80">
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          {t("description")}{" "}
          <Badge
            variant={isActive ? "outline" : "destructive"}
            className="mt-1 capitalize text-sm"
          >
            {isActive ? t("status_active") : t("status_inactive")}
          </Badge>
        </p>
      </CardHeader>

      <CardContent className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant={isActive ? "destructive" : "default"}
              disabled={loading}
            >
              {loading ? (
                <IconLoader className="animate-spin h-4 w-4" />
              ) : isActive ? (
                t("btn_deactivate")
              ) : (
                t("btn_activate")
              )}
            </Button>
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {isActive
                  ? t("dialog_title_deactivate")
                  : t("dialog_title_activate")}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {isActive
                  ? t("dialog_desc_deactivate")
                  : t("dialog_desc_activate")}
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel>{t("dialog_cancel")}</AlertDialogCancel>
              <AlertDialogAction onClick={handleToggle} disabled={loading}>
                {loading ? (
                  <IconLoader className="animate-spin h-4 w-4" />
                ) : (
                  t("dialog_confirm")
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
