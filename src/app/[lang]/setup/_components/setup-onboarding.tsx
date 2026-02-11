"use client";

import { useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { POS_COUNTRY_CONFIG } from "@/lib/country-config";
import { COUNTRY_CITIES } from "@/lib/country-cities";
import { useCreateBusiness } from "@/pos/hooks/use-create-business";

interface SetupOnboardingProps {
  defaultCountry: string;
}

const STORE_TYPES = [
  { value: "grocery", label: "Tienda de abarrotes" },
  { value: "minimarket", label: "Minimarket" },
  { value: "pharmacy", label: "Farmacia" },
  { value: "restaurant", label: "Restaurante" },
  { value: "clothing", label: "Ropa" },
  { value: "electronics", label: "Electrónica" },
  { value: "beauty", label: "Belleza" },
  { value: "hardware", label: "Ferretería" },
  { value: "liquor", label: "Licorería" },
  { value: "other", label: "Otro" },
];

const EMPLOYEE_COUNTS = [
  "1-2",
  "3-5",
  "6-10",
  "11-20",
  "21-50",
  "+50",
];

function registerNameByLang(lang: string) {
  if (lang.startsWith("en")) return "Main Register";
  return "Caja Principal";
}

export function SetupOnboarding({ defaultCountry }: SetupOnboardingProps) {
  const router = useRouter();
  const params = useParams();
  const lang = Array.isArray(params?.lang) ? params?.lang[0] : (params?.lang as string) || "es";

  const [step, setStep] = useState(1);
  const [storeName, setStoreName] = useState("");
  const [employeeName, setEmployeeName] = useState("");
  const [country, setCountry] = useState(defaultCountry);
  const [city, setCity] = useState("");
  const [storeType, setStoreType] = useState("other");
  const [employeeCount, setEmployeeCount] = useState("1-2");
  const [usesPosSystem, setUsesPosSystem] = useState(false);
  const [previousPosName, setPreviousPosName] = useState("");

  const createBusiness = useCreateBusiness();

  const countryConfig = POS_COUNTRY_CONFIG[country] || POS_COUNTRY_CONFIG.US;
  const cities = COUNTRY_CITIES[country] || [];

  const progress = useMemo(() => (step / 3) * 100, [step]);

  const canContinueStep1 = storeName.trim().length >= 2 && employeeName.trim().length >= 2 && city.trim().length >= 2;
  const canContinueStep2 = !!storeType && !!employeeCount;

  async function handleSubmit() {
    if (!canContinueStep1 || !canContinueStep2) return;

    try {
      await createBusiness.mutateAsync({
        storeName: storeName.trim(),
        employeeName: employeeName.trim(),
        country,
        currencyCode: countryConfig.currency,
        city: city.trim(),
        storeType,
        employeeCount,
        usesPosSystem,
        previousPosName: usesPosSystem ? previousPosName.trim() || null : null,
        registerName: registerNameByLang(lang),
        lang,
      });

      toast.success("Tu tienda está lista", {
        description: "Estamos preparando tu acceso al POS.",
      });
      router.push(`/${lang}/store`);
    } catch (error: any) {
      toast.error("No se pudo completar el setup", {
        description: error?.message || "Intenta nuevamente.",
      });
    }
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-background via-background to-muted/30 px-4 py-12">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <div className="space-y-2">
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Configuración inicial
          </div>
          <h1 className="text-2xl font-semibold text-foreground">
            Pongamos tu tienda a punto
          </h1>
          <p className="text-sm text-muted-foreground">
            Completa estos pasos para activar el POS y comenzar a vender.
          </p>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-base">
              {step === 1 && "Datos principales"}
              {step === 2 && "Perfil del negocio"}
              {step === 3 && "Sistema actual"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {step === 1 && (
              <div className="grid gap-5">
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Nombre de la tienda</div>
                  <Input
                    placeholder="Ej. Minimarket Central"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Nombre del owner</div>
                  <Input
                    placeholder="Ej. Laura Martínez"
                    value={employeeName}
                    onChange={(e) => setEmployeeName(e.target.value)}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">País</div>
                    <Select value={country} onValueChange={(value) => {
                      setCountry(value);
                      const defaultCity = (COUNTRY_CITIES[value] || [""])[0] || "";
                      setCity(defaultCity);
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un país" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(POS_COUNTRY_CONFIG).map((code) => (
                          <SelectItem key={code} value={code}>
                            {code} • {POS_COUNTRY_CONFIG[code].currency}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">Ciudad</div>
                    <Input
                      list="city-suggestions"
                      placeholder="Selecciona o escribe"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                    <datalist id="city-suggestions">
                      {cities.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div className="rounded-md border border-dashed border-border/60 bg-muted/30 p-4 text-xs text-muted-foreground">
                  Moneda detectada: {countryConfig.currency} ({countryConfig.symbol})
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-5">
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Tipo de tienda</div>
                  <Select value={storeType} onValueChange={setStoreType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {STORE_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Número de empleados</div>
                  <Select value={employeeCount} onValueChange={setEmployeeCount}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un rango" />
                    </SelectTrigger>
                    <SelectContent>
                      {EMPLOYEE_COUNTS.map((count) => (
                        <SelectItem key={count} value={count}>
                          {count}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid gap-6">
                <div className="flex items-center justify-between rounded-md border border-border/60 p-4">
                  <div>
                    <div className="text-sm font-medium">¿Usas otro POS actualmente?</div>
                    <div className="text-xs text-muted-foreground">
                      Nos ayuda a configurar mejor tu migración.
                    </div>
                  </div>
                  <Switch checked={usesPosSystem} onCheckedChange={setUsesPosSystem} />
                </div>

                {usesPosSystem && (
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">Nombre del POS anterior</div>
                    <Input
                      placeholder="Ej. Square, Shopify, otro"
                      value={previousPosName}
                      onChange={(e) => setPreviousPosName(e.target.value)}
                    />
                  </div>
                )}

                <div className="rounded-md border border-border/60 bg-muted/30 p-4 text-xs text-muted-foreground">
                  Generaremos automáticamente tu PIN y el nombre de la caja principal.
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                onClick={() => setStep((prev) => Math.max(1, prev - 1))}
                disabled={step === 1}
              >
                Atrás
              </Button>
              {step < 3 ? (
                <Button
                  onClick={() => setStep((prev) => prev + 1)}
                  disabled={(step === 1 && !canContinueStep1) || (step === 2 && !canContinueStep2)}
                >
                  Continuar
                </Button>
              ) : (
                <Button onClick={handleSubmit} disabled={createBusiness.isPending}>
                  {createBusiness.isPending ? "Creando..." : "Finalizar"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
