"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { StoreData, useStore } from "@features/stores";
import { clearPosEmployeeSessionAction } from "@features/employees";
import { clearStoredPOSDeviceConfig } from "@features/pos";
import { clearStoreScopedClientData } from "@/lib/auth/clear-store-scoped-client-data";
import { Icons } from "@/components/common/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function SelectStoreClient({ stores }: { stores: StoreData[] }) {
  const { t } = useTranslation("app-common");
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params?.lang[0]
    : (params?.lang as string | undefined) || "es";
  const { setActiveStore } = useStore();
  const [selectedStoreId, setSelectedStoreId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const storeOptions = useMemo(() => stores, [stores]);

  const handleContinue = async () => {
    if (!selectedStoreId) return;
    const selected = storeOptions.find((store) => store.id === selectedStoreId);
    if (!selected) return;

    setIsSubmitting(true);
    await Promise.allSettled([
      clearStoreScopedClientData(),
      clearPosEmployeeSessionAction(),
    ]);
    clearStoredPOSDeviceConfig();
    queryClient.clear();
    setActiveStore(selected);
    router.replace(`/${lang}/store/products`);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <Card className="w-full max-w-2xl border-border/60">
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-2">
            <Icons.logo className="h-6 w-auto" />
            <Icons.logotipo className="h-4 w-auto" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-xl">
              {t("storeSelector.title", {
                defaultValue: "Selecciona una tienda",
              })}
            </CardTitle>
            <p className="text-muted-foreground text-sm">
              {t("storeSelector.description", {
                defaultValue:
                  "Tienes acceso a varias tiendas. Elige cuál quieres abrir para continuar.",
              })}
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <RadioGroup
            className="gap-3"
            value={selectedStoreId}
            onValueChange={setSelectedStoreId}
          >
            {storeOptions.map((store) => (
              <div
                key={store.id}
                className="relative flex items-start gap-3 rounded-lg border border-border p-4 transition has-data-[state=checked]:border-primary/60"
              >
                <RadioGroupItem value={store.id} id={store.id} className="mt-1" />
                <div className="grid gap-1">
                  <Label htmlFor={store.id} className="cursor-pointer">
                    {store.name}
                  </Label>
                  <p className="text-muted-foreground text-sm">
                    {store.city || store.country || store.name_employee}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {t("storeSelector.role", {
                      defaultValue: "Rol: {{role}}",
                      role: store.employee_role,
                    })}
                  </p>
                </div>
              </div>
            ))}
          </RadioGroup>

          <Button
            className="w-full sm:w-auto"
            disabled={!selectedStoreId || isSubmitting}
            onClick={() => void handleContinue()}
          >
            {t("storeSelector.continue", {
              defaultValue: "Continuar",
            })}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
