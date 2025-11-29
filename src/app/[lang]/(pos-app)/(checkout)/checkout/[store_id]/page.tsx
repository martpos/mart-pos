import { LoadingRedirect } from "@/components/loading-redirect";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";
import { createServer } from "@/lib/supabase/server";
import { IconCashRegister } from "@tabler/icons-react";
import { ArrowLeftIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { ErrorCard } from "../../_components/error-card";
import initTranslations from "@/i18n";

export default async function PageCheckoutSelectCashRegister({
  params,
}: {
  params: Promise<{ store_id: string; lang: string }>;
}) {
  const { store_id, lang } = await params;

  const { t } = await initTranslations(lang, ["checkout"]);

  const supabase = await createServer();

  const { data: employee, error: employeeError } = await supabase.rpc(
    "current_employee_in_store",
    { p_store_id: store_id }
  );

  if (employeeError) {
    return (
      <ErrorCard
        title={t("select-cash-register.errorEmployeeTitle")}
        description={t("select-cash-register.errorEmployeeDescription")}
        hideSidebar
        backUrl={`/${lang}/checkout`}
        actionLabel={t("select-cash-register.backToStores")}
        details={employeeError.message}
        lang={lang}
      />
    );
  }

  if (!employee?.is_active) {
    return (
      <ErrorCard
        title={t("select-cash-register.errorStoreAccessTitle")}
        description={t("select-cash-register.errorStoreAccessDescription")}
        actionLabel={t("select-cash-register.backToStores")}
        hideSidebar
        backUrl={`/${lang}/checkout`}
        lang={lang}
      />
    );
  }

  const { data: store, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: store_id }
  );

  if (storeError) {
    if (storeError.message === "STORE_DEACTIVATED_OWNER") {
      return (
        <ErrorCard
          title={t("select-cash-register.errorStoreDeactivatedTitle")}
          description={t(
            "select-cash-register.errorStoreDeactivatedDescription"
          )}
          actionLabel={t("select-cash-register.backToStores")}
          hideSidebar
          backUrl={`/${lang}/checkout`}
          lang={lang}
        />
      );
    }

    return (
      <ErrorCard
        title={t("select-cash-register.errorStoreTitle")}
        description={t("select-cash-register.errorStoreDescription")}
        details={storeError.message}
        actionLabel={t("select-cash-register.backToStores")}
        hideSidebar
        backUrl={`/${lang}/checkout`}
        lang={lang}
      />
    );
  }

  const { data: cash_registers, error: registersError } = await supabase.rpc(
    "get_cash_registers_by_employee",
    { p_store_id: store_id }
  );

  if (registersError) {
    return (
      <ErrorCard
        title={t("select-cash-register.errorRegistersTitle")}
        description={t("select-cash-register.errorRegistersDescription")}
        hideSidebar
        details={registersError.message}
        lang={lang}
      />
    );
  }

  const { data: countStores } = await supabase
    .rpc("get_user_stores")
    .select("id");

  if (cash_registers.length === 0) {
    return (
      <ErrorCard
        title={t("select-cash-register.noRegistersTitle")}
        description={t("select-cash-register.noRegistersDescription")}
        hideSidebar
        actionLabel={t("select-cash-register.backToStores")}
        backUrl={`/${lang}/checkout`}
        lang={lang}
      />
    );
  }

  if (cash_registers.length === 1) {
    return (
      <LoadingRedirect to={`/checkout/${store_id}/${cash_registers[0].id}`} />
    );
  }

  return (
    <div className="p-10 mt-10 space-y-5 max-w-2xl mx-auto">
      {countStores && countStores.length > 1 && (
        <div className="flex justify-start">
          <Button asChild variant="link" size="sm">
            <Link
              href={`/${lang}/checkout`}
              className="flex items-center gap-2"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              {t("select-cash-register.backToStores")}
            </Link>
          </Button>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">{store.name}</CardTitle>
          <div>
            <span className="text-sm text-muted-foreground">
              {t("select-cash-register.roleLabel")}
            </span>{" "}
            <Badge variant="outline">{store.current_user_role}</Badge>
          </div>
        </CardHeader>

        <Separator />

        <CardContent className="flex items-center w-full justify-between">
          <div className="space-y-6 w-full">
            <div>
              <h2 className="font-semibold">
                {t("select-cash-register.selectCashRegisterTitle")}
              </h2>
              <p className="text-muted-foreground text-sm">
                {t("select-cash-register.selectCashRegisterDescription")}
              </p>
            </div>

            <ItemGroup>
              {cash_registers.map((cash_register: any) => (
                <Item
                  className="px-0 [a]:hover:bg-transparent group rounded-none not-last:border-b-input"
                  asChild
                  key={cash_register.id}
                >
                  <Link
                    href={`/checkout/${cash_register.store_id}/${cash_register.id}`}
                  >
                    <>
                      <ItemMedia className="max-md:hidden" variant="icon">
                        <IconCashRegister className="w-5 h-5" />
                      </ItemMedia>

                      <ItemContent>
                        <ItemTitle>{cash_register.name}</ItemTitle>

                        <ItemDescription>
                          <Badge
                            variant={
                              cash_register.is_active ? "green" : "outline"
                            }
                          >
                            {cash_register.is_active
                              ? t("select-cash-register.active")
                              : t("select-cash-register.inactive")}
                          </Badge>
                        </ItemDescription>
                      </ItemContent>

                      <ItemActions>
                        <ChevronRightIcon className="size-4 transition-all relative -left-1 group-hover:left-0 group-hover:size-5" />
                      </ItemActions>
                    </>
                  </Link>
                </Item>
              ))}
            </ItemGroup>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
