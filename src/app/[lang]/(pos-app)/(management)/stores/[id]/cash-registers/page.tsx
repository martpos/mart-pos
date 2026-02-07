import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { getPlans } from "@/lib/getPlans";
import { createServer } from "@/lib/supabase/server";
import { IconFolderCode } from "@tabler/icons-react";
import { IconAlertCircle } from "@tabler/icons-react";
import Link from "next/link";
import { HeaderSection } from "../components/header-section";
import { columns } from "./_components/columns";
import { CreateCashRegisterDialog } from "./_components/create-cash-register-dialog";
import { DataTable } from "./_components/data-table";
import initTranslations from "@/i18n";
import { PersistLastCashRegister } from "@/app/[lang]/(pos-app)/_components/persist-last-cash-register";

export default async function CashRegistersPage({
  params,
}: {
  params: Promise<{ id: string; lang: string }>;
}) {
  const supabase = await createServer();
  const { id: storeId, lang } = await params;

  const { t } = await initTranslations(lang, ["store-cash-registers"]);

  const { data: singleStore, error: storeError } = await supabase.rpc(
    "get_store_by_id",
    { p_store_id: storeId },
  );

  if (storeError) {
    return (
      <div className="text-red-600 p-4 bg-red-100 rounded-lg">
        <h2 className="font-semibold">{t("errors.store_load_failed")}</h2>
        <p className="text-sm">{storeError.message}</p>
      </div>
    );
  }

  const { data: plan } = await supabase
    .rpc("get_subscription_by_store", {
      p_store_id: storeId,
      use_test_mode: process.env.SUPABASE_TEST_MODE || false,
    })
    .select("plan_name")
    .single();

  const { data: planUsage } = await supabase.rpc("get_plan_usage", {
    p_store_id: storeId,
  });

  const planLimits = getPlans().find((p) => p.name === plan?.plan_name);
  const maxRegisters = planLimits?.max_cash_registers ?? 0;
  const usedRegisters = planUsage?.cashRegisters ?? 0;

  const hasReachedLimit =
    usedRegisters >= maxRegisters && (maxRegisters as number) > 0;

  const canUpgradePlan = singleStore?.current_user_role === "owner";

  const { data: cashRegisters, error } = await supabase.rpc(
    "get_store_cash_registers",
    { p_store_id: storeId },
  );

  if (error) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon" className="bg-red-100 dark:bg-red-900/20">
            <IconFolderCode className="h-10 w-10 text-red-500 dark:text-red-400" />
          </EmptyMedia>
          <EmptyTitle>{t("errors.registers_load_failed")}</EmptyTitle>
          <EmptyDescription>
            {error.message || t("errors.registers_load_failed_description")}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const hasCashRegisters = cashRegisters && cashRegisters.length > 0;

  return (
    <div className="space-y-6">
      {cashRegisters.length === 1 ? (
        <PersistLastCashRegister cashRegisterId={cashRegisters[0].id} />
      ) : (
        <PersistLastCashRegister cashRegisterId={""} />
      )}
      {hasReachedLimit && plan?.plan_name === "free" && (
        <div
          className={`${
            canUpgradePlan
              ? "bg-amber-100 border-amber-300 text-amber-800"
              : "bg-red-100 border-red-300 text-red-800"
          } border px-4 py-3 rounded-md flex items-start gap-3`}
        >
          <IconAlertCircle
            className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
              canUpgradePlan ? "text-amber-700" : "text-red-700"
            }`}
          />

          <div>
            <p className="font-semibold text-sm">
              {t("plan_limit.limit_reached_title")}
            </p>

            {canUpgradePlan ? (
              <p className="text-sm leading-tight opacity-90">
                {t("plan_limit.owner_message")} (<b>{usedRegisters}</b>{" "}
                {t("common.of")} <b>{maxRegisters}</b>).
                <Link
                  href="/billing"
                  className="underline font-medium hover:text-amber-900"
                >
                  {t("plan_limit.upgrade_link")}
                </Link>
              </p>
            ) : (
              <p className="text-sm leading-tight opacity-90">
                {t("plan_limit.non_owner_message")} (<b>{usedRegisters}</b>{" "}
                {t("common.of")} <b>{maxRegisters}</b>).
              </p>
            )}
          </div>
        </div>
      )}

      {/* 🧾 Cabecera */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <HeaderSection
          title={t("header.title")}
          description={t("header.description")}
        />

        <CreateCashRegisterDialog storeId={storeId}>
          <Button size="sm" disabled={hasReachedLimit}>
            {t("buttons.new_register")}
          </Button>
        </CreateCashRegisterDialog>
      </div>

      {hasCashRegisters ? (
        <DataTable columns={columns} data={cashRegisters} />
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconFolderCode className="h-10 w-10 text-muted-foreground" />
            </EmptyMedia>

            <EmptyTitle>{t("empty_state.title")}</EmptyTitle>
            <EmptyDescription>{t("empty_state.description")}</EmptyDescription>
          </EmptyHeader>

          <EmptyContent>
            <CreateCashRegisterDialog storeId={storeId}>
              <Button disabled={hasReachedLimit}>
                {t("buttons.create_register")}
              </Button>
            </CreateCashRegisterDialog>
          </EmptyContent>
        </Empty>
      )}
    </div>
  );
}
