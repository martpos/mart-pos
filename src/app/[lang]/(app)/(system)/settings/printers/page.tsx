"use client";

import { PageTitle, Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { useMposCoreBridgeController } from "@/lib/mpos-core/bridge-controller";
import type { BridgePrinter } from "@/lib/mpos-core/client";
import { cn } from "@/lib/utils";
import type { PrinterStatus } from "@/types/bootstrap";
import {
  IconCheck,
  IconPrinter,
  IconReceipt,
  IconRefresh,
  IconTag,
} from "@tabler/icons-react";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";

function formatPrinterLastSeen(value: string | null | undefined) {
  if (!value) return null;
  if (!value.startsWith("unix:")) return value;

  const unixValue = Number(value.replace("unix:", ""));
  if (!Number.isFinite(unixValue)) return value;

  return new Date(unixValue * 1000).toLocaleString();
}

function getPrinterStatusLabel(
  status: PrinterStatus | string | null | undefined,
  t: (key: string, options?: Record<string, unknown>) => string,
) {
  if (status === "online") return t("agent-card.online_label");
  if (status === "offline") return t("agent-card.offline_label");
  return t("agent-card.unknown_status_label");
}

function getPrinterStatusTone(status: PrinterStatus | string | null | undefined) {
  if (status === "online") {
    return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  }

  if (status === "offline") {
    return "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-300";
  }

  return "border-border bg-muted text-muted-foreground";
}

function getPrinterMetaValue(
  value: string | number | null | undefined,
  fallback: string,
) {
  if (value == null || value === "") return fallback;
  return String(value);
}

export default function Page() {
  const { t } = useTranslation("settings");
  const {
    defaultPrinter,
    handleForgetBridge,
    forgetBridgePending,
    handlePrintSampleReceipt,
    handlePrintTest,
    handleRefreshAll,
    handleSetDefaultPrinter,
    isAutoPairing,
    isConnected,
    isLinked,
    printers,
    printCooldownActive,
    printReceiptPending,
    printTestPending,
    refreshAllPending,
    setDefaultPrinterPending,
    uiState,
  } = useMposCoreBridgeController();

  const readyPrinters = printers.filter(
    (printer) => printer.status === "online",
  );
  const firstReadyPrinter =
    readyPrinters.find((printer) => printer.receiptCapable) ??
    readyPrinters[0] ??
    null;

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-6 p-4 transition-opacity duration-300",
        isAutoPairing ? "opacity-80" : "opacity-100",
      )}
    >
      <div className="space-y-2">
        <PageTitle>{t("agent-card.page_title")}</PageTitle>
        <Text variant="muted">{t("agent-card.page_description")}</Text>
      </div>

      <Card className="overflow-hidden border-border/70">
        <CardHeader className="border-b border-border/60 bg-muted/20">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-base">
                {t("agent-card.printers_title")}
              </CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Text variant="muted">
                  {t("agent-card.printers_summary", {
                    ready: readyPrinters.length,
                    total: printers.length,
                  })}
                </Text>
                <Badge variant={isConnected ? "secondary" : "outline"}>
                  {t(`agent-card.ui_state.${uiState}.label`)}
                </Badge>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => void handleRefreshAll()}
              disabled={refreshAllPending}
            >
              {refreshAllPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <IconRefresh className="size-4" />
              )}
              {t("agent-card.printers_refresh")}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 p-4 md:p-5">
          {!isConnected ? (
            <div className="rounded-2xl border border-dashed p-6">
              <Text weight="medium">{t("agent-card.printers_agent_off")}</Text>
            </div>
          ) : !isLinked ? (
            <div className="rounded-2xl border border-dashed p-6">
              <Text weight="medium">
                {t("agent-card.printers_requires_pairing")}
              </Text>
            </div>
          ) : printers.length === 0 ? (
            <Empty className="rounded-2xl border border-dashed py-10">
              <EmptyHeader>
                <EmptyMedia>
                  <IconPrinter className="size-10 text-muted-foreground/50" />
                </EmptyMedia>
                <EmptyTitle>{t("agent-card.printers_none")}</EmptyTitle>
                <EmptyDescription>
                  {t("agent-card.printers_empty_description")}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <>
              <div className="space-y-3">
                {printers.map((printer) => {
                  const isDefault =
                    printer.isDefault || defaultPrinter?.id === printer.id;

                  return (
                    <article
                      key={printer.id}
                      className="rounded-2xl border border-border/70 bg-card p-4 md:p-5"
                    >
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                          <div className="flex items-start gap-3">
                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted">
                              <IconPrinter className="size-5 text-muted-foreground" />
                            </div>

                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <Text weight="semibold" className="truncate">
                                  {printer.name}
                                </Text>
                                {isDefault ? (
                                  <Badge variant="secondary">
                                    {t("agent-card.default_label")}
                                  </Badge>
                                ) : null}
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "text-xs",
                                    getPrinterStatusTone(printer.status),
                                  )}
                                >
                                  {getPrinterStatusLabel(printer.status, t)}
                                </Badge>
                              </div>

                              <Text variant="muted">
                                {printer.manufacturer ||
                                  t("agent-card.unknown")}
                                {printer.model ? ` · ${printer.model}` : ""}
                              </Text>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {!isDefault ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  void handleSetDefaultPrinter(printer.id)
                                }
                                disabled={setDefaultPrinterPending}
                              >
                                {setDefaultPrinterPending ? (
                                  <Loader2 className="size-4 animate-spin" />
                                ) : (
                                  <IconTag className="size-4" />
                                )}
                                {t("agent-card.use_default")}
                              </Button>
                            ) : null}

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => void handlePrintTest(printer.id)}
                              disabled={printTestPending || printCooldownActive}
                            >
                              {printTestPending ? (
                                <Loader2 className="size-4 animate-spin" />
                              ) : (
                                <IconPrinter className="size-4" />
                              )}
                              {t("agent-card.test_print")}
                            </Button>

                            <Button
                              type="button"
                              size="sm"
                              onClick={() =>
                                void handlePrintSampleReceipt(printer.id)
                              }
                              disabled={printReceiptPending || printCooldownActive}
                            >
                              {printReceiptPending ? (
                                <Loader2 className="size-4 animate-spin" />
                              ) : (
                                <IconReceipt className="size-4" />
                              )}
                              {t("agent-card.sample_receipt")}
                            </Button>
                          </div>
                        </div>

                        <div className="grid gap-4 border-t border-border/60 pt-4 text-sm sm:grid-cols-2 xl:grid-cols-4">
                          <div>
                            <Text variant="caption">
                              {t("agent-card.connection_type")}
                            </Text>
                            <Text weight="medium" className="mt-1">
                              {getPrinterMetaValue(
                                printer.connectionType,
                                t("agent-card.unknown"),
                              )}
                            </Text>
                          </div>
                          <div>
                            <Text variant="caption">
                              {t("agent-card.driver")}
                            </Text>
                            <Text weight="medium" className="mt-1">
                              {getPrinterMetaValue(
                                printer.driver,
                                t("agent-card.unknown"),
                              )}
                            </Text>
                          </div>
                          <div>
                            <Text variant="caption">
                              {t("agent-card.paper_width")}
                            </Text>
                            <Text weight="medium" className="mt-1">
                              {getPrinterMetaValue(
                                printer.paperWidthMm,
                                t("agent-card.unknown"),
                              )}
                            </Text>
                          </div>
                          <div>
                            <Text variant="caption">
                              {t("agent-card.serial_number")}
                            </Text>
                            <Text weight="medium" className="mt-1">
                              {getPrinterMetaValue(
                                printer.serialNumber,
                                t("agent-card.unknown"),
                              )}
                            </Text>
                          </div>
                          <div>
                            <Text variant="caption">
                              {t("agent-card.printer_id")}
                            </Text>
                            <Text weight="medium" className="mt-1 break-all">
                              {printer.id}
                            </Text>
                          </div>
                          <div>
                            <Text variant="caption">
                              {t("agent-card.last_seen_at")}
                            </Text>
                            <Text weight="medium" className="mt-1">
                              {formatPrinterLastSeen(printer.lastSeenAt) ||
                                t("agent-card.unknown")}
                            </Text>
                          </div>
                          <div>
                            <Text variant="caption">
                              {t("agent-card.vendor_id")}
                            </Text>
                            <Text weight="medium" className="mt-1">
                              {getPrinterMetaValue(
                                printer.vendorId,
                                t("agent-card.unknown"),
                              )}
                            </Text>
                          </div>
                          <div>
                            <Text variant="caption">
                              {t("agent-card.product_id")}
                            </Text>
                            <Text weight="medium" className="mt-1">
                              {getPrinterMetaValue(
                                printer.productId,
                                t("agent-card.unknown"),
                              )}
                            </Text>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/70 bg-card/80">
        <CardHeader className="pb-2">
          <Text variant="caption">{t("agent-card.bridge_status_label")}</Text>
          <CardTitle className="text-base">
            {t("agent-card.forget_bridge")}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Text variant="muted">
            {t("agent-card.forget_bridge_description")}
          </Text>

          <Button
            type="button"
            variant="outline"
            onClick={() => void handleForgetBridge()}
            disabled={!isLinked || forgetBridgePending}
          >
            {forgetBridgePending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : null}
            {t("agent-card.forget_bridge")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
