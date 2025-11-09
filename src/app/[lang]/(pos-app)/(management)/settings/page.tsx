import { ChooseTheme } from "@/components/choose-theme";
import { LanguageChanger } from "@/components/language-changer";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { createServer } from "@/lib/supabase/server";
import { IconBuildingStore } from "@tabler/icons-react";
import { Globe, LogOut, Palette, User } from "lucide-react";
import { ButtonLogout } from "./_components/button-logout";
import { CreateStoreDialog } from "./_components/create-store-dialog";

export default async function SettingsPage() {
  const supabase = await createServer();

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;

  const { data: plan } = await supabase
    .rpc("get_subscription", {
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("plan_name")
    .single();

  const { data: businessStatus } = await supabase.rpc(
    "check_user_business_status"
  );

  const businessId = businessStatus?.business_id || null;
  const last_sign_in_at = user?.last_sign_in_at;
  const email_verified = user?.user_metadata.email_verified;

  return (
    <div className="min-h-screen w-full bg-background">
      <div className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12">
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Configuración
          </h1>
          <p className="text-muted-foreground">
            Administra tus preferencias y configuración de cuenta
          </p>
        </div>

        <div className="space-y-6 w-full">
          <Card>
            <CardContent>
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    Cuenta
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Información de tu cuenta
                  </p>
                </div>
              </div>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-muted-foreground mb-1">
                      Correo electrónico
                    </p>
                    <p className="text-sm text-foreground font-medium break-all">
                      {user?.email || "Cargando..."}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-muted-foreground mb-1">
                      Último inicio de sesión
                    </p>
                    <p className="text-sm text-foreground font-medium">
                      {last_sign_in_at
                        ? new Date(last_sign_in_at).toLocaleString("es-ES", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "No disponible"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-muted-foreground mb-1">
                      Estado de verificación
                    </p>
                    <div className="mt-1.5">
                      {email_verified ? (
                        <Badge
                          variant="default"
                          className="bg-green-500/10 text-green-700 dark:text-green-400 hover:bg-green-500/20"
                        >
                          Verificado
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20"
                        >
                          No verificado
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                  <Globe className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    Idioma
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Selecciona tu idioma preferido
                  </p>
                </div>
              </div>
              <div className="ml-[52px]">
                <LanguageChanger />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                  <Palette className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    Apariencia
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Personaliza el tema de la aplicación
                  </p>
                </div>
              </div>
              <div className="ml-[52px]">
                <ChooseTheme />
              </div>
            </CardContent>
          </Card>

          {plan?.plan_name !== "free" && (
            <Card>
              <CardContent>
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg">
                    <IconBuildingStore className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-foreground">
                      Create new Store
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Crea una nueva tienda la cual podrás administrar
                    </p>
                  </div>
                </div>

                <div className="ml-[52px]">
                  {businessId ? (
                    <CreateStoreDialog businessId={businessId} />
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      No se encontró un negocio asociado. Crea uno primero.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
          <Card>
            <CardContent>
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-destructive/10">
                  <LogOut className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    Sesión
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Cierra tu sesión actual
                  </p>
                </div>
              </div>
              <div className="ml-[52px]">
                <ButtonLogout />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
