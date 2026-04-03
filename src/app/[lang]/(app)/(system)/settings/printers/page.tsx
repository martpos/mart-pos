"use client";

import Image from "next/image";
import Link from "next/link";
import { PageTitle, SectionTitle, Text } from "@/components/common/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { OTPInput } from "@/components/ui/otp-input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMposCoreBridgeController } from "@/lib/mpos-core/bridge-controller";
import {
  DEFAULT_MPOS_CORE_RECEIPT_PREFERENCES,
  getStoredMposCoreReceiptPreferences,
  saveMposCoreReceiptPreferences,
  type MposCoreReceiptPreferences,
} from "@/lib/mpos-core/receipt-preferences";
import { cn } from "@/lib/utils";
import type { PrinterStatus } from "@/types/bootstrap";
import {
  IconLink,
  IconDots,
  IconEye,
  IconMessage2,
  IconPrinter,
  IconReceipt,
  IconTag,
  IconReload,
} from "@tabler/icons-react";
import {
  BadgeInfo,
  ArrowUpRightIcon,
  Cable,
  ClipboardPaste,
  Cpu,
  HardDrive,
  Loader2,
  MapPin,
  MessageSquareText,
  Package,
  QrCode,
  Receipt,
  ScanBarcode,
  Scissors,
  ShieldCheck,
  Smartphone,
  Unlink,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

function getPrinterStatusLabel(
  status: PrinterStatus | string | null | undefined,
  t: (key: string, options?: Record<string, unknown>) => string,
) {
  if (status === "online") return t("agent-card.online_label");
  if (status === "offline") return t("agent-card.offline_label");
  return t("agent-card.unknown_status_label");
}

function getPrinterStatusTone(
  status: PrinterStatus | string | null | undefined,
) {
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

function formatPaperWidth(value: string | null | undefined, fallback: string) {
  if (!value) return fallback;
  if (value === "mm58") return "58 mm";
  if (value === "mm80") return "80 mm";
  if (value === "unknown") return fallback;
  return value;
}

function formatPrinterType(
  value: string | null | undefined,
  t: (key: string, options?: Record<string, unknown>) => string,
) {
  if (!value || value === "unknown") return t("agent-card.unknown");
  if (value === "thermal") return t("agent-card.printer_type_thermal");
  if (value === "inkjet") return t("agent-card.printer_type_inkjet");
  if (value === "laser") return t("agent-card.printer_type_laser");
  if (value === "label") return t("agent-card.printer_type_label");
  return value;
}

function formatConnectionType(
  value: string | null | undefined,
  t: (key: string, options?: Record<string, unknown>) => string,
) {
  if (!value || value === "unknown") return t("agent-card.unknown");
  if (value === "usb") return "USB";
  if (value === "network") return t("agent-card.connection_network");
  if (value === "bluetooth") return t("agent-card.connection_bluetooth");
  if (value === "system") return t("agent-card.connection_system");
  return value;
}

function getRecordValue(value: unknown, key: string) {
  if (!value || typeof value !== "object") return undefined;
  return (value as Record<string, unknown>)[key];
}

function formatLinkedAgo(value: string | null | undefined, nowMs: number) {
  if (!value) return null;

  const parsed = new Date(value).getTime();
  if (!Number.isFinite(parsed)) return null;

  const minutes = Math.max(0, Math.floor((nowMs - parsed) / 60000));
  if (minutes < 1) return "Ahora mismo";
  if (minutes < 60) return `Hace ${minutes} min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;

  const days = Math.floor(hours / 24);
  return `Hace ${days} d`;
}

function formatPrinterTimestamp(
  value: string | null | undefined,
  fallback: string,
) {
  if (!value) return fallback;
  if (!value.startsWith("unix:")) return value;

  const unixValue = Number(value.replace("unix:", ""));
  if (!Number.isFinite(unixValue)) return fallback;

  return new Date(unixValue * 1000).toLocaleString();
}

function DetailItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 py-2">
      <div className="mt-0.5 text-muted-foreground">{icon}</div>
      <div className="min-w-0">
        <Text variant="caption">{label}</Text>
        <Text className="mt-0.5">{value}</Text>
      </div>
    </div>
  );
}

function PreferenceSwitchRow({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border/70 p-3">
      <div className="space-y-1">
        <Text weight="medium">{label}</Text>
        <Text variant="caption">{description}</Text>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

const RECEIPT_FINAL_MESSAGE_MAX_LENGTH = 80;
const RECEIPT_COMMERCIAL_TEXT_MAX_LENGTH = 180;
const RECEIPT_FISCAL_TEXT_MAX_LENGTH = 220;

function CharacterCountInput({
  value,
  maxLength,
  placeholder,
  onChange,
  icon,
}: {
  value: string;
  maxLength: number;
  placeholder: string;
  onChange: (value: string) => void;
  icon: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="relative">
        <InputGroup>
          <InputGroupInput
            value={value}
            onChange={(event) =>
              onChange(event.target.value.slice(0, maxLength))
            }
            maxLength={maxLength}
            placeholder={placeholder}
            className="pe-16"
          />
          <InputGroupAddon align="inline-start">{icon}</InputGroupAddon>
        </InputGroup>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-xs tabular-nums text-muted-foreground">
          {value.length}/{maxLength}
        </div>
      </div>
    </div>
  );
}

function CharacterCountTextarea({
  value,
  maxLength,
  placeholder,
  onChange,
  icon,
}: {
  value: string;
  maxLength: number;
  placeholder: string;
  onChange: (value: string) => void;
  icon: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <InputGroup>
        <InputGroupTextarea
          value={value}
          onChange={(event) => onChange(event.target.value.slice(0, maxLength))}
          maxLength={maxLength}
          placeholder={placeholder}
        />
        <InputGroupAddon align="block-start">{icon}</InputGroupAddon>
      </InputGroup>
      <p className="text-right text-xs tabular-nums text-muted-foreground">
        {maxLength - value.length}
      </p>
    </div>
  );
}

export default function Page() {
  const { t } = useTranslation("settings");
  const bridgeController = useMposCoreBridgeController();
  const {
    credentials,
    defaultPrinter,
    handleForgetBridge,
    handleRefreshAll,
    forgetBridgePending,
    handleManualPairing,
    handlePrintSampleReceipt,
    handlePrintTest,
    handleSetDefaultPrinter,
    isAutoPairing,
    isConnected,
    isLinked,
    isManualPairing,
    manualCode,
    printers,
    printCooldownActive,
    printReceiptPending,
    printTestPending,
    refreshAllPending,
    screenState,
    setManualCode,
    setDefaultPrinterPending,
    uiState,
  } = bridgeController;
  const isRefreshAllPending = bridgeController.refreshAllPending ?? false;
  const [disconnectDialogOpen, setDisconnectDialogOpen] = useState(false);
  const [detailsPrinterId, setDetailsPrinterId] = useState<string | null>(null);
  const [receiptPreferencesOpen, setReceiptPreferencesOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [receiptPreferencesReady, setReceiptPreferencesReady] = useState(false);
  const [receiptPreferences, setReceiptPreferences] =
    useState<MposCoreReceiptPreferences>(DEFAULT_MPOS_CORE_RECEIPT_PREFERENCES);

  const readyPrinters = printers.filter(
    (printer) => printer.status === "online",
  );
  const detailsPrinter =
    printers.find((printer) => printer.id === detailsPrinterId) ?? null;

  useEffect(() => {
    if (screenState !== "paired") return;

    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60000);

    return () => window.clearInterval(timer);
  }, [screenState]);

  useEffect(() => {
    setReceiptPreferences(getStoredMposCoreReceiptPreferences());
    setReceiptPreferencesReady(true);
  }, []);

  useEffect(() => {
    if (!receiptPreferencesReady) return;
    saveMposCoreReceiptPreferences(receiptPreferences);
  }, [receiptPreferences, receiptPreferencesReady]);

  const updateReceiptDocumentRule = (
    type: "standardSale" | "electronicInvoice",
    key: "includeCommercialText" | "includeFiscalText",
    value: boolean,
  ) => {
    setReceiptPreferences((current) => ({
      ...current,
      documentRules: {
        ...current.documentRules,
        [type]: {
          ...current.documentRules[type],
          [key]: value,
        },
      },
    }));
  };

  const handlePasteCode = async () => {
    if (!navigator?.clipboard) return;
    const value = await navigator.clipboard.readText();
    setManualCode(value.replace(/\D/g, "").slice(0, 6));
  };

  if (screenState !== "paired") {
    if (uiState === "bridge_unavailable") {
      return (
        <div className="flex min-h-[70vh] w-full items-center justify-center p-4">
          <Empty className="rounded-2xl py-10">
            <EmptyHeader>
              <EmptyMedia variant="default">
                <Image
                  src="/mpos-core-icon.png"
                  alt="MPOS Core"
                  width={100}
                  height={100}
                  className="size-14 object-contain"
                />
              </EmptyMedia>
              <EmptyTitle>{t("agent-card.connect_empty_title")}</EmptyTitle>
              <EmptyDescription>
                {t("agent-card.connect_empty_description")}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="mt-0 flex-row justify-center gap-2">
              <Button asChild>
                <a
                  href="https://github.com/mart-pos/mpos-core/releases"
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("agent-card.connect_empty_download")}
                </a>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleRefreshAll()}
                disabled={isRefreshAllPending}
              >
                {isRefreshAllPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <IconReload className="size-4" />
                )}
                {t("agent-card.connect_empty_refresh")}
              </Button>
            </EmptyContent>
            <Button
              variant="link"
              asChild
              className="text-muted-foreground"
              size="sm"
            >
              <Link href="/mpos-core">
                {t("agent-card.connect_empty_docs")}
                <ArrowUpRightIcon className="size-4" />
              </Link>
            </Button>
          </Empty>
        </div>
      );
    }

    return (
      <div
        className={cn(
          "flex min-h-[70vh] w-full items-center justify-center p-4 transition-opacity duration-300",
          isAutoPairing || isManualPairing ? "opacity-80" : "opacity-100",
        )}
      >
        <Empty className="rounded-2xl py-10">
          <EmptyHeader>
            <EmptyMedia variant="default">
              <Image
                src="/mpos-core-icon.png"
                alt="MPOS Core"
                width={100}
                height={100}
                className="size-14 object-contain"
              />
            </EmptyMedia>
            <EmptyTitle>{t("agent-card.connect_title")}</EmptyTitle>
            <EmptyDescription>
              {`${t("agent-card.connect_description")} ${t(
                `agent-card.ui_state.${uiState}.description`,
              )}`}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="max-w-md">
            <div className="space-y-2">
              <OTPInput
                length={6}
                value={manualCode}
                onChange={(value) => setManualCode(value.replace(/\D/g, ""))}
                disabled={isManualPairing}
              />
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => void handlePasteCode()}
              >
                <ClipboardPaste className="size-4" />
                {t("agent-card.paste_code")}
              </Button>
              <Button
                type="button"
                onClick={() => void handleManualPairing()}
                disabled={isManualPairing || manualCode.length !== 6}
              >
                {isManualPairing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <IconLink className="size-4" />
                )}
                {t("agent-card.connect_action")}
              </Button>
            </div>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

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

      <div className="w-full space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <SectionTitle>
              {t("agent-card.connection_ready_title")}
            </SectionTitle>
            <Text variant="muted">
              {t("agent-card.connection_ready_description")}
            </Text>
          </div>
        </div>

        <div className="rounded-2xl border border-border p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex size-10 items-center justify-center">
              <Image
                src="/logo-light.svg"
                width={32}
                height={32}
                alt="Mart POS"
                className="size-8 invert dark:invert-0"
              />
            </div>
            <div className="min-w-0 flex-1">
              <Text className="truncate">
                {(credentials?.clientBrowser || "Mart POS") +
                  " " +
                  t("agent-card.connection_device_separator") +
                  " " +
                  t("agent-card.this_device")}
              </Text>
              <Text variant="caption">
                {formatLinkedAgo(credentials?.pairedAt, nowMs) ||
                  t("agent-card.connection_now")}
              </Text>
            </div>
            <Button
              variant="destructive"
              size="lg"
              className="w-fit"
              onClick={() => setDisconnectDialogOpen(true)}
              disabled={forgetBridgePending}
            >
              {forgetBridgePending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Unlink className="size-4" />
              )}
              {t("agent-card.forget_bridge")}
            </Button>
          </div>
        </div>
      </div>

      <div className="w-full space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <SectionTitle>
              {t("agent-card.printers_section_title")}
            </SectionTitle>
            <Text variant="muted">
              {t("agent-card.printers_summary", {
                ready: readyPrinters.length,
                total: printers.length,
              })}
            </Text>
          </div>
        </div>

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
          <div className="rounded-2xl border border-border overflow-hidden">
            {printers.map((printer) => {
              const isDefault =
                printer.isDefault || defaultPrinter?.id === printer.id;

              return (
                <div
                  key={printer.id}
                  className="not-last:border-b not-last:border-border p-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 border items-center justify-center rounded-full bg-secondary">
                        <IconPrinter className="size-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <Text weight="normal" className="truncate">
                          {printer.name}
                        </Text>
                        <Text variant="caption">
                          {(printer.manufacturer ||
                            t("agent-card.unknown_manufacturer")) +
                            (printer.model ? ` · ${printer.model}` : "") +
                            " · " +
                            formatPaperWidth(
                              printer.paperWidthMm,
                              t("agent-card.unknown"),
                            )}
                        </Text>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isDefault ? (
                        <Badge variant="secondary" className="text-xs">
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
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-lg"
                            className="h-8 w-8 cursor-pointer"
                          >
                            <IconDots className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="min-w-56">
                          <DropdownMenuGroup>
                            <DropdownMenuLabel>
                              {t("agent-card.printer_details_group")}
                            </DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={() => setDetailsPrinterId(printer.id)}
                            >
                              <IconEye className="size-4" />
                              {t("agent-card.view_details")}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                !isDefault
                                  ? void handleSetDefaultPrinter(printer.id)
                                  : undefined
                              }
                              disabled={isDefault || setDefaultPrinterPending}
                            >
                              <IconTag className="size-4" />
                              {t("agent-card.use_default")}
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                          <DropdownMenuSeparator />
                          <DropdownMenuGroup>
                            <DropdownMenuLabel>
                              {t("agent-card.printer_actions_group")}
                            </DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={() => void handlePrintTest(printer.id)}
                              disabled={printTestPending || printCooldownActive}
                            >
                              <IconPrinter className="size-4" />
                              {t("agent-card.test_print")}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                void handlePrintSampleReceipt(printer.id)
                              }
                              disabled={
                                printReceiptPending || printCooldownActive
                              }
                            >
                              <IconReceipt className="size-4" />
                              {t("agent-card.sample_receipt")}
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Card className="border-border/70">
        <CardHeader className="space-y-2">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <CardTitle className="text-base">
                {t("agent-card.receipt_preferences_title")}
              </CardTitle>
              <Text variant="muted">
                {t("agent-card.receipt_preferences_description")}
              </Text>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => setReceiptPreferencesOpen(true)}
            >
              {t("agent-card.receipt_preferences_customize_action")}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="space-y-1 border-b border-border/70 pb-4">
              <div className="space-y-1">
                <Text variant="caption">
                  {t("agent-card.receipt_final_message_label")}
                </Text>
                <Text className="line-clamp-2">
                  {receiptPreferences.finalMessage ||
                    t("agent-card.receipt_preferences_not_configured")}
                </Text>
              </div>
            </div>
            <div className="space-y-1 border-b border-border/70 pb-4">
              <div className="space-y-1">
                <Text variant="caption">
                  {t("agent-card.receipt_commercial_text_label")}
                </Text>
                <Text className="line-clamp-2">
                  {receiptPreferences.commercialText ||
                    t("agent-card.receipt_preferences_not_configured")}
                </Text>
              </div>
            </div>
            <div className="space-y-1 border-b border-border/70 pb-4">
              <div className="space-y-1">
                <Text variant="caption">
                  {t("agent-card.receipt_fiscal_text_label")}
                </Text>
                <Text className="line-clamp-2">
                  {receiptPreferences.fiscalText ||
                    t("agent-card.receipt_preferences_not_configured")}
                </Text>
              </div>
            </div>
            <div className="space-y-1 border-b border-border/70 pb-4">
              <div className="space-y-1">
                <Text variant="caption">
                  {t("agent-card.receipt_preferences_codes_title")}
                </Text>
                <Text>
                  {receiptPreferences.showLogo
                    ? t("agent-card.receipt_preferences_logo_on")
                    : t("agent-card.receipt_preferences_logo_off")}
                  {" · "}
                  {receiptPreferences.showQr
                    ? t("agent-card.receipt_preferences_qr_barcode_on")
                    : t("agent-card.receipt_preferences_qr_barcode_off")}
                  {" · "}
                  {receiptPreferences.showBarcode
                    ? t("agent-card.receipt_preferences_barcode_on")
                    : t("agent-card.receipt_preferences_barcode_off")}
                </Text>
              </div>
            </div>
            <div className="space-y-1 border-b border-border/70 pb-4">
              <div className="space-y-1">
                <Text variant="caption">
                  {t("agent-card.receipt_layout_label")}
                </Text>
                <Text>
                  {receiptPreferences.logoSize === "small"
                    ? t("agent-card.receipt_logo_size_small")
                    : receiptPreferences.logoSize === "large"
                      ? t("agent-card.receipt_logo_size_large")
                      : t("agent-card.receipt_logo_size_medium")}
                  {" · "}
                  {receiptPreferences.layoutDensity === "compact"
                    ? t("agent-card.receipt_layout_compact")
                    : t("agent-card.receipt_layout_comfortable")}
                  {" · "}
                  {receiptPreferences.receiptStructure === "grouped"
                    ? t("agent-card.receipt_structure_grouped")
                    : t("agent-card.receipt_structure_detailed")}
                </Text>
              </div>
            </div>
            <div className="space-y-1 border-b border-border/70 pb-4">
              <div className="space-y-1">
                <Text variant="caption">
                  {t("agent-card.receipt_cut_rule_label")}
                </Text>
                <Text>
                  {receiptPreferences.includeCut === "always"
                    ? t("agent-card.receipt_cut_rule_always")
                    : receiptPreferences.includeCut === "receipts_only"
                      ? t("agent-card.receipt_cut_rule_receipts_only")
                      : t("agent-card.receipt_cut_rule_never")}
                  {" · "}
                  {receiptPreferences.includeCashDrawer === "cash_sales"
                    ? t("agent-card.receipt_cash_drawer_rule_cash_sales")
                    : receiptPreferences.includeCashDrawer === "always"
                      ? t("agent-card.receipt_cash_drawer_rule_always")
                      : t("agent-card.receipt_cash_drawer_rule_never")}
                </Text>
              </div>
            </div>
            <div className="space-y-1">
              <div className="space-y-1">
                <Text variant="caption">
                  {t("agent-card.receipt_document_rules_title")}
                </Text>
                <Text>
                  {receiptPreferences.documentRules.standardSale
                    .includeCommercialText
                    ? t("agent-card.receipt_preferences_standard_commercial_on")
                    : t(
                        "agent-card.receipt_preferences_standard_commercial_off",
                      )}
                  {" · "}
                  {receiptPreferences.documentRules.electronicInvoice
                    .includeFiscalText
                    ? t("agent-card.receipt_preferences_fiscal_enabled")
                    : t("agent-card.receipt_preferences_fiscal_disabled")}
                  {" · "}
                  {receiptPreferences.openCashDrawerOnEverySale
                    ? t("agent-card.receipt_preferences_open_drawer_enabled")
                    : t("agent-card.receipt_preferences_open_drawer_disabled")}
                </Text>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Sheet
        open={receiptPreferencesOpen}
        onOpenChange={setReceiptPreferencesOpen}
      >
        <SheetContent className="w-full gap-0 sm:max-w-2xl">
          <SheetHeader className="border-b">
            <SheetTitle>{t("agent-card.receipt_preferences_title")}</SheetTitle>
            <SheetDescription>
              {t("agent-card.receipt_preferences_description")}
            </SheetDescription>
          </SheetHeader>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            <Tabs
              defaultValue="texts"
              className="flex min-h-0 flex-1 flex-col gap-4"
            >
              <TabsList variant="line" className="w-full justify-start">
                <TabsTrigger value="texts">
                  {t("agent-card.receipt_preferences_tab_texts")}
                </TabsTrigger>
                <TabsTrigger value="layout">
                  {t("agent-card.receipt_preferences_tab_layout")}
                </TabsTrigger>
                <TabsTrigger value="rules">
                  {t("agent-card.receipt_preferences_tab_rules")}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="texts" className="mt-0 space-y-5">
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-2">
                    <Label>{t("agent-card.receipt_final_message_label")}</Label>
                    <CharacterCountInput
                      value={receiptPreferences.finalMessage}
                      maxLength={RECEIPT_FINAL_MESSAGE_MAX_LENGTH}
                      placeholder={t(
                        "agent-card.receipt_final_message_placeholder",
                      )}
                      onChange={(value) =>
                        setReceiptPreferences((current) => ({
                          ...current,
                          finalMessage: value,
                        }))
                      }
                      icon={<IconMessage2 className="size-4" />}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>
                      {t("agent-card.receipt_commercial_text_label")}
                    </Label>
                    <CharacterCountTextarea
                      value={receiptPreferences.commercialText}
                      maxLength={RECEIPT_COMMERCIAL_TEXT_MAX_LENGTH}
                      placeholder={t(
                        "agent-card.receipt_commercial_text_placeholder",
                      )}
                      onChange={(value) =>
                        setReceiptPreferences((current) => ({
                          ...current,
                          commercialText: value,
                        }))
                      }
                      icon={<MessageSquareText className="size-4" />}
                    />
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-2">
                    <Label>{t("agent-card.receipt_fiscal_text_label")}</Label>
                    <CharacterCountTextarea
                      value={receiptPreferences.fiscalText}
                      maxLength={RECEIPT_FISCAL_TEXT_MAX_LENGTH}
                      placeholder={t(
                        "agent-card.receipt_fiscal_text_placeholder",
                      )}
                      onChange={(value) =>
                        setReceiptPreferences((current) => ({
                          ...current,
                          fiscalText: value,
                        }))
                      }
                      icon={<Receipt className="size-4" />}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="layout" className="mt-0 space-y-5">
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-2">
                    <Label>{t("agent-card.receipt_logo_size_label")}</Label>
                    <Select
                      value={receiptPreferences.logoSize}
                      onValueChange={(value) =>
                        setReceiptPreferences((current) => ({
                          ...current,
                          logoSize:
                            value as MposCoreReceiptPreferences["logoSize"],
                        }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="small">
                          {t("agent-card.receipt_logo_size_small")}
                        </SelectItem>
                        <SelectItem value="medium">
                          {t("agent-card.receipt_logo_size_medium")}
                        </SelectItem>
                        <SelectItem value="large">
                          {t("agent-card.receipt_logo_size_large")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{t("agent-card.receipt_layout_label")}</Label>
                    <Select
                      value={receiptPreferences.layoutDensity}
                      onValueChange={(value) =>
                        setReceiptPreferences((current) => ({
                          ...current,
                          layoutDensity:
                            value as MposCoreReceiptPreferences["layoutDensity"],
                        }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="compact">
                          {t("agent-card.receipt_layout_compact")}
                        </SelectItem>
                        <SelectItem value="comfortable">
                          {t("agent-card.receipt_layout_comfortable")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{t("agent-card.receipt_structure_label")}</Label>
                    <Select
                      value={receiptPreferences.receiptStructure}
                      onValueChange={(value) =>
                        setReceiptPreferences((current) => ({
                          ...current,
                          receiptStructure:
                            value as MposCoreReceiptPreferences["receiptStructure"],
                        }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="grouped">
                          {t("agent-card.receipt_structure_grouped")}
                        </SelectItem>
                        <SelectItem value="detailed">
                          {t("agent-card.receipt_structure_detailed")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-2">
                    <Label>{t("agent-card.receipt_cut_rule_label")}</Label>
                    <Select
                      value={receiptPreferences.includeCut}
                      onValueChange={(value) =>
                        setReceiptPreferences((current) => ({
                          ...current,
                          includeCut:
                            value as MposCoreReceiptPreferences["includeCut"],
                        }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="always">
                          {t("agent-card.receipt_cut_rule_always")}
                        </SelectItem>
                        <SelectItem value="receipts_only">
                          {t("agent-card.receipt_cut_rule_receipts_only")}
                        </SelectItem>
                        <SelectItem value="never">
                          {t("agent-card.receipt_cut_rule_never")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>
                      {t("agent-card.receipt_cash_drawer_rule_label")}
                    </Label>
                    <Select
                      value={receiptPreferences.includeCashDrawer}
                      onValueChange={(value) =>
                        setReceiptPreferences((current) => ({
                          ...current,
                          includeCashDrawer:
                            value as MposCoreReceiptPreferences["includeCashDrawer"],
                        }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash_sales">
                          {t("agent-card.receipt_cash_drawer_rule_cash_sales")}
                        </SelectItem>
                        <SelectItem value="always">
                          {t("agent-card.receipt_cash_drawer_rule_always")}
                        </SelectItem>
                        <SelectItem value="never">
                          {t("agent-card.receipt_cash_drawer_rule_never")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-3 lg:grid-cols-2">
                  <PreferenceSwitchRow
                    label={t("agent-card.receipt_show_logo_label")}
                    description={t("agent-card.receipt_show_logo_description")}
                    checked={receiptPreferences.showLogo}
                    onCheckedChange={(checked) =>
                      setReceiptPreferences((current) => ({
                        ...current,
                        showLogo: checked,
                      }))
                    }
                  />
                  <PreferenceSwitchRow
                    label={t("agent-card.receipt_show_qr_label")}
                    description={t("agent-card.receipt_show_qr_description")}
                    checked={receiptPreferences.showQr}
                    onCheckedChange={(checked) =>
                      setReceiptPreferences((current) => ({
                        ...current,
                        showQr: checked,
                      }))
                    }
                  />
                  <PreferenceSwitchRow
                    label={t("agent-card.receipt_show_barcode_label")}
                    description={t(
                      "agent-card.receipt_show_barcode_description",
                    )}
                    checked={receiptPreferences.showBarcode}
                    onCheckedChange={(checked) =>
                      setReceiptPreferences((current) => ({
                        ...current,
                        showBarcode: checked,
                      }))
                    }
                  />
                  <PreferenceSwitchRow
                    label={t("agent-card.receipt_open_drawer_each_sale_label")}
                    description={t(
                      "agent-card.receipt_open_drawer_each_sale_description",
                    )}
                    checked={receiptPreferences.openCashDrawerOnEverySale}
                    onCheckedChange={(checked) =>
                      setReceiptPreferences((current) => ({
                        ...current,
                        openCashDrawerOnEverySale: checked,
                      }))
                    }
                  />
                </div>
              </TabsContent>

              <TabsContent value="rules" className="mt-0 space-y-4">
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="space-y-3">
                    <Text weight="medium">
                      {t("agent-card.receipt_rule_standard_sale_title")}
                    </Text>
                    <div className="space-y-3">
                      <PreferenceSwitchRow
                        label={t(
                          "agent-card.receipt_rule_include_commercial_label",
                        )}
                        description={t(
                          "agent-card.receipt_rule_include_commercial_description",
                        )}
                        checked={
                          receiptPreferences.documentRules.standardSale
                            .includeCommercialText
                        }
                        onCheckedChange={(checked) =>
                          updateReceiptDocumentRule(
                            "standardSale",
                            "includeCommercialText",
                            checked,
                          )
                        }
                      />
                      <PreferenceSwitchRow
                        label={t(
                          "agent-card.receipt_rule_include_fiscal_label",
                        )}
                        description={t(
                          "agent-card.receipt_rule_include_fiscal_description",
                        )}
                        checked={
                          receiptPreferences.documentRules.standardSale
                            .includeFiscalText
                        }
                        onCheckedChange={(checked) =>
                          updateReceiptDocumentRule(
                            "standardSale",
                            "includeFiscalText",
                            checked,
                          )
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Text weight="medium">
                      {t("agent-card.receipt_rule_electronic_title")}
                    </Text>
                    <div className="space-y-3">
                      <PreferenceSwitchRow
                        label={t(
                          "agent-card.receipt_rule_include_commercial_label",
                        )}
                        description={t(
                          "agent-card.receipt_rule_include_commercial_description",
                        )}
                        checked={
                          receiptPreferences.documentRules.electronicInvoice
                            .includeCommercialText
                        }
                        onCheckedChange={(checked) =>
                          updateReceiptDocumentRule(
                            "electronicInvoice",
                            "includeCommercialText",
                            checked,
                          )
                        }
                      />
                      <PreferenceSwitchRow
                        label={t(
                          "agent-card.receipt_rule_include_fiscal_label",
                        )}
                        description={t(
                          "agent-card.receipt_rule_include_fiscal_description",
                        )}
                        checked={
                          receiptPreferences.documentRules.electronicInvoice
                            .includeFiscalText
                        }
                        onCheckedChange={(checked) =>
                          updateReceiptDocumentRule(
                            "electronicInvoice",
                            "includeFiscalText",
                            checked,
                          )
                        }
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <SheetFooter className="border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setReceiptPreferencesOpen(false)}
            >
              {t("agent-card.close_modal")}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Dialog
        open={disconnectDialogOpen}
        onOpenChange={setDisconnectDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t("agent-card.forget_bridge_dialog_title")}
            </DialogTitle>
            <DialogDescription>
              {t("agent-card.forget_bridge_dialog_description")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDisconnectDialogOpen(false)}
            >
              {t("agent-card.close_modal")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setDisconnectDialogOpen(false);
                void handleForgetBridge();
              }}
            >
              {t("agent-card.forget_bridge_confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={detailsPrinter !== null}
        onOpenChange={(open) => {
          if (!open) setDetailsPrinterId(null);
        }}
      >
        <DialogContent className="flex h-[36rem] max-w-2xl flex-col">
          <DialogHeader>
            <DialogTitle>{t("agent-card.details_title")}</DialogTitle>
            <DialogDescription>
              {t("agent-card.details_description")}
            </DialogDescription>
          </DialogHeader>

          {detailsPrinter ? (
            <Tabs
              defaultValue="general"
              className="flex min-h-0 flex-1 flex-col gap-4"
            >
              <TabsList variant="line" className="w-full justify-start">
                <TabsTrigger value="general">
                  <BadgeInfo className="size-4" />
                  {t("agent-card.details_tab_general")}
                </TabsTrigger>
                <TabsTrigger value="device">
                  <Cpu className="size-4" />
                  {t("agent-card.details_tab_device")}
                </TabsTrigger>
                <TabsTrigger value="advanced">
                  <ShieldCheck className="size-4" />
                  {t("agent-card.details_tab_advanced")}
                </TabsTrigger>
              </TabsList>

              <TabsContent
                value="general"
                className="mt-0 min-h-0 flex-1 overflow-y-auto pr-2"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <DetailItem
                    icon={<IconTag className="size-4" />}
                    label={t("agent-card.printer_id")}
                    value={getPrinterMetaValue(
                      detailsPrinter.id,
                      t("agent-card.unknown"),
                    )}
                  />
                  <DetailItem
                    icon={<BadgeInfo className="size-4" />}
                    label={t("agent-card.status_label")}
                    value={getPrinterStatusLabel(detailsPrinter.status, t)}
                  />
                  <DetailItem
                    icon={<Package className="size-4" />}
                    label={t("agent-card.manufacturer")}
                    value={getPrinterMetaValue(
                      detailsPrinter.manufacturer,
                      t("agent-card.unknown_manufacturer"),
                    )}
                  />
                  <DetailItem
                    icon={<Package className="size-4" />}
                    label={t("agent-card.model")}
                    value={getPrinterMetaValue(
                      detailsPrinter.model,
                      t("agent-card.unknown"),
                    )}
                  />
                  <DetailItem
                    icon={<IconPrinter className="size-4" />}
                    label={t("agent-card.type_label")}
                    value={formatPrinterType(detailsPrinter.type, t)}
                  />
                  <DetailItem
                    icon={<Receipt className="size-4" />}
                    label={t("agent-card.paper_width")}
                    value={formatPaperWidth(
                      detailsPrinter.paperWidthMm,
                      t("agent-card.unknown"),
                    )}
                  />
                  <DetailItem
                    icon={<IconReceipt className="size-4" />}
                    label={t("agent-card.receipt_capable")}
                    value={
                      detailsPrinter.receiptCapable
                        ? t("agent-card.yes")
                        : t("agent-card.no")
                    }
                  />
                  <DetailItem
                    icon={<MapPin className="size-4" />}
                    label={t("agent-card.last_seen_at")}
                    value={formatPrinterTimestamp(
                      detailsPrinter.lastSeenAt,
                      t("agent-card.unknown"),
                    )}
                  />
                </div>
              </TabsContent>

              <TabsContent
                value="device"
                className="mt-0 min-h-0 flex-1 overflow-y-auto pr-2"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <DetailItem
                    icon={<Cable className="size-4" />}
                    label={t("agent-card.connection_type")}
                    value={formatConnectionType(
                      detailsPrinter.connectionType ||
                        detailsPrinter.connection,
                      t,
                    )}
                  />
                  <DetailItem
                    icon={<HardDrive className="size-4" />}
                    label={t("agent-card.driver")}
                    value={getPrinterMetaValue(
                      detailsPrinter.driver,
                      t("agent-card.unknown"),
                    )}
                  />
                  <DetailItem
                    icon={<Cpu className="size-4" />}
                    label={t("agent-card.system_name")}
                    value={getPrinterMetaValue(
                      detailsPrinter.systemName,
                      t("agent-card.unknown"),
                    )}
                  />
                  <DetailItem
                    icon={<IconTag className="size-4" />}
                    label={t("agent-card.serial_number")}
                    value={getPrinterMetaValue(
                      detailsPrinter.serialNumber,
                      t("agent-card.unknown"),
                    )}
                  />
                  <DetailItem
                    icon={<IconTag className="size-4" />}
                    label={t("agent-card.vendor_id")}
                    value={getPrinterMetaValue(
                      detailsPrinter.vendorId,
                      t("agent-card.unknown"),
                    )}
                  />
                  <DetailItem
                    icon={<IconTag className="size-4" />}
                    label={t("agent-card.product_id")}
                    value={getPrinterMetaValue(
                      detailsPrinter.productId,
                      t("agent-card.unknown"),
                    )}
                  />
                  <DetailItem
                    icon={<Smartphone className="size-4" />}
                    label={t("agent-card.is_usb_device")}
                    value={
                      detailsPrinter.isUsbDevice
                        ? t("agent-card.yes")
                        : t("agent-card.no")
                    }
                  />
                  <DetailItem
                    icon={<HardDrive className="size-4" />}
                    label={t("agent-card.is_system_printer")}
                    value={
                      detailsPrinter.isSystemPrinter
                        ? t("agent-card.yes")
                        : t("agent-card.no")
                    }
                  />
                </div>
              </TabsContent>

              <TabsContent
                value="advanced"
                className="mt-0 min-h-0 flex-1 overflow-y-auto pr-2"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <DetailItem
                    icon={<Scissors className="size-4" />}
                    label={t("agent-card.supports_cut")}
                    value={
                      getRecordValue(
                        detailsPrinter.capabilities,
                        "supportsCut",
                      ) === true ||
                      getRecordValue(detailsPrinter.profile, "supportsCut") ===
                        true
                        ? t("agent-card.yes")
                        : t("agent-card.no")
                    }
                  />
                  <DetailItem
                    icon={<QrCode className="size-4" />}
                    label={t("agent-card.supports_qr")}
                    value={
                      getRecordValue(
                        detailsPrinter.capabilities,
                        "supportsQr",
                      ) === true ||
                      getRecordValue(detailsPrinter.profile, "supportsQr") ===
                        true
                        ? t("agent-card.yes")
                        : t("agent-card.no")
                    }
                  />
                  <DetailItem
                    icon={<ScanBarcode className="size-4" />}
                    label={t("agent-card.supports_barcode")}
                    value={
                      getRecordValue(
                        detailsPrinter.capabilities,
                        "supportsBarcode",
                      ) === true ||
                      getRecordValue(
                        detailsPrinter.profile,
                        "supportsBarcode",
                      ) === true
                        ? t("agent-card.yes")
                        : t("agent-card.no")
                    }
                  />
                  <DetailItem
                    icon={<BadgeInfo className="size-4" />}
                    label={t("agent-card.encoding")}
                    value={getPrinterMetaValue(
                      getRecordValue(
                        detailsPrinter.capabilities,
                        "encoding",
                      ) as string | number | null | undefined,
                      getPrinterMetaValue(
                        getRecordValue(detailsPrinter.profile, "encoding") as
                          | string
                          | number
                          | null
                          | undefined,
                        t("agent-card.unknown"),
                      ),
                    )}
                  />
                  <DetailItem
                    icon={<ShieldCheck className="size-4" />}
                    label={t("agent-card.capabilities")}
                    value={
                      getRecordValue(
                        detailsPrinter.capabilities,
                        "supportsCashDrawer",
                      ) === true
                        ? t("agent-card.cash_drawer_available")
                        : t("agent-card.basic_support")
                    }
                  />
                  <DetailItem
                    icon={<Receipt className="size-4" />}
                    label={t("agent-card.profile")}
                    value={formatPaperWidth(
                      getRecordValue(detailsPrinter.profile, "paperWidthMm") as
                        | string
                        | null
                        | undefined,
                      t("agent-card.unknown"),
                    )}
                  />
                </div>
              </TabsContent>
            </Tabs>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDetailsPrinterId(null)}
            >
              {t("agent-card.close_modal")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
