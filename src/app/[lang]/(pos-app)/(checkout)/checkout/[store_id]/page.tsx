"use server";

import { LoadingRedirect } from "@/components/loading-redirect";
import { Badge } from "@/components/ui/badge";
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
import initTranslations from "@/i18n";
import { getError } from "@/lib/errors";
import { createServer } from "@/lib/supabase/server";
import { IconCashRegister, IconChevronRight } from "@tabler/icons-react";
import Link from "next/link";
import { ErrorCard } from "../../_components/error-card";
import BackStores from "../../_components/back-stores";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { PersistLastStore } from "../../../_components/persist-last-store";
import { PersistLastCashRegister } from "../../../_components/persist-last-cash-register";

export default async function PageCheckoutSelectCashRegister({
  params,
}: {
  params: Promise<{ store_id: string; lang: string }>;
}) {
  const { store_id, lang } = await params;
  const { t } = await initTranslations(lang, ["checkout"]);
  const supabase = await createServer();
  const c = await cookies();
  const last_store_id = c.get("last_store_id")?.value;
  const last_cash_register_id = c.get("last_cash_register_id")?.value;

  if (last_store_id && last_cash_register_id) {
    redirect(`/checkout/${last_store_id}/${last_cash_register_id}`);
  }

  // 2. Obtener tienda
  const { data: store, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: store_id }
  );

  if (storeError) {
    const err = getError(storeError.message, lang);

    return (
      <>
        <PersistLastCashRegister cashRegisterId={""} />
        <PersistLastStore storeId={""} />
        <ErrorCard
          title={err.title}
          description={err.detail}
          details={storeError.message}
          hideSidebar
          backUrl={`/${lang}/checkout`}
          actionLabel={t("select-cash-register.backToStores")}
          lang={lang}
        />
      </>
    );
  }

  // 3. Obtener cajas del empleado
  const { data: cash_registers, error: registersError } = await supabase.rpc(
    "get_cash_registers_by_employee",
    { p_store_id: store_id }
  );

  if (registersError) {
    const err = getError(registersError.message, lang);

    return (
      <>
        <PersistLastCashRegister cashRegisterId={""} />
        <PersistLastStore storeId={""} />
        <ErrorCard
          title={err.title}
          description={err.detail}
          details={registersError.message}
          hideSidebar
          lang={lang}
        />
      </>
    );
  }

  // 4. Obtener lista de tiendas para determinar si mostrar "volver"
  const { data: countStores } = await supabase
    .rpc("get_user_stores")
    .select("id");

  if (cash_registers.length === 0) {
    return (
      <>
        <PersistLastCashRegister cashRegisterId={""} />
        <PersistLastStore storeId={""} />
        <ErrorCard
          title={t("select-cash-register.noRegistersTitle")}
          description={t("select-cash-register.noRegistersDescription")}
          hideSidebar
          backUrl={`/${lang}/checkout`}
          actionLabel={t("select-cash-register.backToStores")}
          lang={lang}
        />
      </>
    );
  }

  if (cash_registers.length === 1) {
    return (
      <>
        <PersistLastStore storeId={store_id}>
          <LoadingRedirect
            to={`/checkout/${store_id}/${cash_registers[0].id}`}
          />
        </PersistLastStore>
      </>
    );
  }

  return (
    <div className="p-10 mt-10 space-y-5 max-w-2xl mx-auto">
      <PersistLastStore storeId={store_id} />

      {countStores && countStores.length > 1 && <BackStores />}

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
                  key={cash_register.id}
                  asChild
                  className="px-0 [a]:hover:bg-transparent group rounded-none not-last:border-b-input"
                >
                  <Link
                    href={`/checkout/${cash_register.store_id}/${cash_register.id}`}
                  >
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
                      <IconChevronRight className="size-4 transition-all relative -left-1 group-hover:left-0 group-hover:size-5" />
                    </ItemActions>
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
