"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import GenericExpandableList from "@/components/pos/expandable-list";
import { cn } from "@/lib/utils";
import { PageTitle, Text } from "@/components/typography";
import { useMposCoreBridgeController } from "@/lib/mpos-core/bridge-controller";
import {
  IconAlertCircle,
  IconCheck,
  IconPrinter,
  IconReceipt,
  IconTag,
} from "@tabler/icons-react";
import { AlertCircle, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { BridgePrinter } from "@/lib/mpos-core/client";

function formatPrinterBool(value: boolean | null | undefined, t: (key: string) => string) {
  if (value == null) return t("agent-card.unknown");
  return value ? t("agent-card.yes") : t("agent-card.no");
}

function formatPrinterLastSeen(value: string | null | undefined) {
  if (!value) return null;
  if (!value.startsWith("unix:")) return value;

  const unixValue = Number(value.replace("unix:", ""));
  if (!Number.isFinite(unixValue)) return value;

  return new Date(unixValue * 1000).toLocaleString();
}

function formatCapability(
  printer: BridgePrinter,
  key: string,
  t: (key: string) => string,
) {
  const capabilities = printer.capabilities as Record<string, unknown> | null;
  const profile = printer.profile as Record<string, unknown> | null;
  const value = capabilities?.[key] ?? profile?.[key];

  if (typeof value === "boolean") {
    return formatPrinterBool(value, t);
  }

  if (value == null || value === "") {
    return t("agent-card.unknown");
  }

  return String(value);
}

export default function Page() {
  const { t } = useTranslation("settings");
  const {
    bridgeErrorMessage,
    bridgeErrorTitleKey,
    defaultPrinter,
    handleManualPairing,
    handlePrintSampleReceipt,
    handlePrintTest,
    handleSetDefaultPrinter,
    isAutoPairing,
    isConnected,
    isLinked,
    isManualPairDialogOpen,
    isManualPairing,
    manualCode,
    pairRequested,
    pairingRecoveryKey,
    printers,
    setIsManualPairDialogOpen,
    setManualCode,
    uiState,
  } = useMposCoreBridgeController();

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-6 pt-4 transition-opacity duration-300",
        isAutoPairing ? "opacity-80" : "opacity-100",
      )}
    >
      <div className="space-y-2">
        <PageTitle>{t("agent-card.page_title")}</PageTitle>
        <Text variant="muted">{t("agent-card.page_description")}</Text>
      </div>

      <section className="space-y-4">
        {isConnected ? (
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border bg-background p-4">
              <Text variant="caption">{t("agent-card.bridge_status_label")}</Text>
              <Text weight="medium" className="mt-1">
                {t(`agent-card.ui_state.${uiState}.label`)}
              </Text>
            </div>
            <div className="rounded-xl border bg-background p-4">
              <Text variant="caption">{t("agent-card.default_title")}</Text>
              <Text weight="medium" className="mt-1">
                {defaultPrinter?.name || t("agent-card.default_empty")}
              </Text>
            </div>
          </div>
        ) : null}

        {isAutoPairing ? (
          <div className="flex items-center gap-2 rounded-xl border border-dashed bg-muted/30 p-4">
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
            <Text weight="medium">{t("agent-card.pairing_auto_loading")}</Text>
          </div>
        ) : null}

        {bridgeErrorMessage ? (
          <div className="flex flex-col gap-2 rounded-xl border-2 border-destructive/20 bg-destructive/5 p-4">
            <div className="flex items-center gap-2">
              <IconAlertCircle className="size-4 text-destructive" />
              <Text weight="semibold" variant="destructive">
                {t(bridgeErrorTitleKey)}
              </Text>
            </div>
            <Text variant="destructive">{bridgeErrorMessage}</Text>
            {pairingRecoveryKey ? (
              <Text variant="muted">{t(pairingRecoveryKey)}</Text>
            ) : null}
          </div>
        ) : null}

        {!isLinked && isConnected ? (
          <div className="flex items-center justify-between gap-4 rounded-xl border border-dashed bg-background p-4">
            <div className="min-w-0">
              <Text weight="medium">
                {pairRequested
                  ? t("agent-card.ui_state.pairing_active.label")
                  : t("agent-card.pairing_not_linked")}
              </Text>
              <Text variant="muted" className="mt-1">
                {pairRequested
                  ? t("agent-card.pairing_auto_description")
                  : t("agent-card.pairing_not_linked_description")}
              </Text>
            </div>
          </div>
        ) : null}
      </section>

      <section className="space-y-3">
        <div>
          {!isConnected ? (
            <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
              {t("agent-card.printers_agent_off")}
            </div>
          ) : !isLinked ? (
            <div className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
              {t("agent-card.printers_requires_pairing")}
            </div>
          ) : printers.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia>
                  <IconPrinter className="size-10 text-muted-foreground/50" />
                </EmptyMedia>
                <EmptyTitle>{t("agent-card.printers_none")}</EmptyTitle>
                <EmptyDescription>
                  {t("agent-card.default_empty")}
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent />
            </Empty>
          ) : (
            <GenericExpandableList
              items={printers}
              identifier={(printer) => printer.id}
              actionsLabel={t("agent-card.actions_label")}
              mainInfo={{
                title: (printer) => printer.name,
                subtitle: (printer) => printer.id,
                mobileSubtitle: (printer) =>
                  printer.isDefault || defaultPrinter?.id === printer.id
                    ? t("agent-card.default_label")
                    : t("agent-card.printer_ready"),
                showImageContainer: true,
                fallbackIcon: (
                  <IconPrinter className="size-5 text-muted-foreground/60" />
                ),
              }}
              columns={[]}
              detailGroups={[
                {
                  items: [
                    {
                      label: t("agent-card.manufacturer"),
                      render: (printer) =>
                        printer.manufacturer || t("agent-card.unknown"),
                    },
                    {
                      label: t("agent-card.model"),
                      render: (printer) => printer.model || t("agent-card.unknown"),
                    },
                    {
                      label: t("agent-card.printer_id"),
                      render: (printer) => printer.id,
                    },
                    {
                      label: t("agent-card.serial_number"),
                      render: (printer) =>
                        printer.serialNumber || t("agent-card.unknown"),
                    },
                  ],
                },
                {
                  items: [
                    {
                      label: t("agent-card.connection_type"),
                      render: (printer) =>
                        printer.connectionType || t("agent-card.unknown"),
                    },
                    {
                      label: t("agent-card.driver"),
                      render: (printer) => printer.driver || t("agent-card.unknown"),
                    },
                    {
                      label: t("agent-card.paper_width"),
                      render: (printer) =>
                        printer.paperWidthMm || t("agent-card.unknown"),
                    },
                    {
                      label: t("agent-card.status_label"),
                      render: (printer) => printer.status || t("agent-card.unknown"),
                    },
                    {
                      label: t("agent-card.last_seen_at"),
                      render: (printer) =>
                        formatPrinterLastSeen(printer.lastSeenAt) ||
                        t("agent-card.unknown"),
                    },
                  ],
                },
                {
                  items: [
                    {
                      label: t("agent-card.vendor_id"),
                      render: (printer) =>
                        printer.vendorId != null
                          ? String(printer.vendorId)
                          : t("agent-card.unknown"),
                    },
                    {
                      label: t("agent-card.product_id"),
                      render: (printer) =>
                        printer.productId != null
                          ? String(printer.productId)
                          : t("agent-card.unknown"),
                    },
                    {
                      label: t("agent-card.receipt_capable"),
                      render: (printer) =>
                        formatPrinterBool(printer.receiptCapable, t),
                    },
                    {
                      label: t("agent-card.supports_cut"),
                      render: (printer) =>
                        formatCapability(printer, "supportsCut", t),
                    },
                    {
                      label: t("agent-card.supports_qr"),
                      render: (printer) =>
                        formatCapability(printer, "supportsQr", t),
                    },
                    {
                      label: t("agent-card.supports_barcode"),
                      render: (printer) =>
                        formatCapability(printer, "supportsBarcode", t),
                    },
                    {
                      label: t("agent-card.encoding"),
                      render: (printer) =>
                        formatCapability(printer, "encoding", t),
                    },
                  ],
                },
              ]}
              statusBadge={(printer) =>
                printer.isDefault || defaultPrinter?.id === printer.id ? (
                  <Badge variant="secondary">
                    {t("agent-card.default_label")}
                  </Badge>
                ) : (
                  <Badge variant="outline">
                    {t("agent-card.printer_ready")}
                  </Badge>
                )
              }
              actions={[
                {
                  label: (printer) =>
                    printer.isDefault || defaultPrinter?.id === printer.id
                      ? t("agent-card.default_label")
                      : t("agent-card.use_default"),
                  icon: (printer) =>
                    printer.isDefault || defaultPrinter?.id === printer.id ? (
                      <IconCheck className="size-4 text-emerald-600" />
                    ) : (
                      <IconTag className="size-4" />
                    ),
                  onClick: (printer) => {
                    if (printer.isDefault || defaultPrinter?.id === printer.id)
                      return;
                    void handleSetDefaultPrinter(printer.id);
                  },
                },
                {
                  label: () => t("agent-card.test_print"),
                  icon: () => <IconPrinter className="size-4" />,
                  onClick: (printer) => {
                    void handlePrintTest(printer.id);
                  },
                },
                {
                  label: () => t("agent-card.sample_receipt"),
                  icon: () => <IconReceipt className="size-4" />,
                  onClick: (printer) => {
                    void handlePrintSampleReceipt(printer.id);
                  },
                },
              ]}
            />
          )}
        </div>
      </section>

      <Dialog
        open={isManualPairDialogOpen}
        onOpenChange={(open) =>
          !isManualPairing && setIsManualPairDialogOpen(open)
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("agent-card.manual_pair_action")}</DialogTitle>
            <DialogDescription>
              {t("agent-card.pairing_manual_description")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Text variant="caption">{t("agent-card.manual_code_label")}</Text>
            <Input
              value={manualCode}
              onChange={(event) => setManualCode(event.target.value)}
              placeholder={t("agent-card.manual_code_placeholder")}
            />
          </div>

          {bridgeErrorMessage && !isLinked ? (
            <Text variant="destructive">{bridgeErrorMessage}</Text>
          ) : null}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsManualPairDialogOpen(false)}
              disabled={isManualPairing}
            >
              {t("agent-card.close_modal")}
            </Button>
            <Button
              onClick={() => void handleManualPairing()}
              disabled={isManualPairing}
            >
              {isManualPairing ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  {t("agent-card.manual_pair_action")}
                </>
              ) : (
                t("agent-card.manual_pair_action")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
