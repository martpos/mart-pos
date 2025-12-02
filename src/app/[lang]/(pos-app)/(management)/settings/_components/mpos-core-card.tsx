"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getError } from "@/lib/errors";
import { Loader2, Power, ServerOff, Star, Usb } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface PrinterInfo {
  vendorId: number;
  productId: number;
  manufacturer: string | null;
  product: string | null;
  serial: string | null;
  isThermalPrinter: boolean;
}

export function PrinterAgentCard() {
  const { t, i18n } = useTranslation("settings", {
    keyPrefix: "agent-card",
  });

  const lang = i18n.language === "es" ? "es" : "en";

  const [status, setStatus] = useState<"online" | "offline" | "error">(
    "offline"
  );
  const [loading, setLoading] = useState(false);
  const [toggling, setToggling] = useState(false);

  const [printers, setPrinters] = useState<PrinterInfo[]>([]);
  const [defaultPrinter, setDefaultPrinter] = useState<{
    vendorId: number;
    productId: number;
  } | null>(null);

  const API = "http://localhost:3300";

  // ===============================================
  // LOAD STATUS
  // ===============================================
  async function loadStatus(silent = false) {
    try {
      const res = await fetch(`${API}/agent/status`, {
        signal: AbortSignal.timeout(1800),
      });
      const data = await res.json();

      if (!data.ok && !silent) {
        const e = getError(data.code, lang);
        toast.error(e.title, { description: e.detail });
      }

      setStatus(data.enabled ? "online" : "offline");
      return true;
    } catch {
      const e = getError("FAILED_TO_FETCH", lang);

      if (!silent) {
        toast.error(e.title, { description: e.detail });
      }

      setStatus("error");
      return false;
    }
  }

  // ===============================================
  // LOAD PRINTER LIST
  // ===============================================
  async function loadPrinters(silent = false) {
    if (status === "error") return;

    setLoading(true);
    try {
      const res = await fetch(`${API}/printers`);
      const data = await res.json();

      if (!data.ok) {
        if (!silent) {
          const e = getError(data.code, lang);
          toast.error(e.title, { description: e.detail });
        }
        setPrinters([]);
      } else {
        setPrinters(data.printers || []);
      }
    } catch {
      if (!silent) {
        const e = getError("FAILED_TO_FETCH", lang);
        toast.error(e.title, { description: e.detail });
      }

      setStatus("error");
      setPrinters([]);
    }
    setLoading(false);
  }

  // ===============================================
  // LOAD DEFAULT PRINTER
  // ===============================================
  async function loadDefaultPrinter(silent = false) {
    if (status === "error") return;

    try {
      const res = await fetch(`${API}/printer/default`);
      const data = await res.json();

      if (!data.ok && !silent) {
        const e = getError(data.code, lang);
        toast.error(e.title, { description: e.detail });
      }

      setDefaultPrinter(data.defaultPrinter || null);
    } catch {
      if (!silent) {
        const e = getError("FAILED_TO_FETCH", lang);
        toast.error(e.title, { description: e.detail });
      }
    }
  }

  // ===============================================
  // SET DEFAULT PRINTER
  // ===============================================
  async function handleSetDefault(p: PrinterInfo) {
    if (status !== "online") return;

    try {
      const res = await fetch(`${API}/printer/default`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: p.vendorId,
          productId: p.productId,
        }),
      });

      const data = await res.json();
      if (!data.ok) {
        const e = getError(data.code, lang);
        toast.error(e.title, {
          description: e.detail,
        });
        return;
      }

      setDefaultPrinter({
        vendorId: p.vendorId,
        productId: p.productId,
      });

      toast.success(t("printers_set_default"));
    } catch {
      const e = getError("FAILED_TO_FETCH", lang);
      toast.error(e.title, {
        description: e.detail,
      });
    }
  }

  // ===============================================
  // TOGGLE AGENT (ON/OFF)
  // ===============================================
  async function toggleAgent() {
    if (status === "error") return;

    setToggling(true);
    const endpoint = status === "online" ? "/agent/off" : "/agent/on";

    try {
      const res = await fetch(`${API}${endpoint}`, { method: "POST" });
      const data = await res.json();

      if (!data.ok) {
        const e = getError(data.code, lang);
        toast.error(e.title, {
          description: e.detail,
        });
      }

      setStatus(data.enabled ? "online" : "offline");
    } catch {
      const e = getError("FAILED_TO_FETCH", lang);
      toast.error(e.title, {
        description: e.detail,
      });
      setStatus("error");
    }

    setToggling(false);
  }

  // ===============================================
  // TEST PRINT
  // ===============================================
  async function handleTestPrint() {
    if (status !== "online") return;

    try {
      const res = await fetch(`${API}/print-test`);
      const data = await res.json();

      if (!data.ok) {
        const e = getError(data.code, lang);
        toast.error(e.title, {
          description: e.detail,
        });
        return;
      }

      toast.success(t("test_sent"));
    } catch {
      const e = getError("FAILED_TO_FETCH", lang);
      toast.error(e.title, {
        description: e.detail,
      });
    }
  }

  // ===============================================
  async function init(silent = true) {
    const alive = await loadStatus(silent);
    if (!alive) return;

    await loadPrinters(silent);
    await loadDefaultPrinter(silent);
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <Card>
      <CardContent className="space-y-6">
        {/* ENCABEZADO */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Usb className="w-5 h-5 text-primary" />
          </div>

          <div>
            <h2 className="text-xl font-semibold">{t("title")}</h2>
            <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
          </div>

          {status !== "error" && (
            <Button
              className="ml-auto"
              variant={status === "online" ? "destructive" : "default"}
              onClick={toggleAgent}
              disabled={toggling}
            >
              {toggling ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Power className="w-4 h-4 mr-1" />
              )}
              {status === "online" ? t("btn_off") : t("btn_on")}
            </Button>
          )}
        </div>

        {/* ERROR */}
        {status === "error" && (
          <div className="p-5 border rounded-lg bg-neutral-50 text-neutral-700 text-sm space-y-4">
            <div className="flex items-start gap-3">
              <ServerOff className="w-5 h-5 text-neutral-500 mt-0.5" />

              <div className="flex-1 space-y-2">
                <p className="font-semibold text-neutral-900">
                  {t("error_title")}
                </p>

                <p className="text-xs leading-relaxed">
                  {t("error_description")}
                </p>

                <ul className="text-xs list-disc list-inside space-y-1">
                  <li>{t("error_reason_1")}</li>
                  <li>{t("error_reason_2")}</li>
                  <li>{t("error_reason_3")}</li>
                </ul>

                <p className="text-xs leading-relaxed">{t("error_help")}</p>

                <a
                  href="https://martpos.app/mpos-core"
                  className="underline text-xs font-medium"
                  target="_blank"
                >
                  {t("error_download")}
                </a>
              </div>
            </div>

            <div className="flex justify-end">
              <Button size="sm" variant="outline" onClick={() => init(false)}>
                {t("error_retry")}
              </Button>
            </div>
          </div>
        )}

        {/* IMPRESORAS */}
        {status !== "error" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-muted-foreground">
                {t("printers_title")}
              </h3>

              <Button
                variant="outline"
                size="sm"
                disabled={loading || status !== "online"}
                onClick={() => init(false)}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  t("printers_refresh")
                )}
              </Button>
            </div>

            <div className="border rounded-lg p-3 bg-muted/10">
              {status !== "online" ? (
                <p className="text-sm text-muted-foreground">
                  {t("printers_agent_off")}
                </p>
              ) : printers.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t("printers_none")}
                </p>
              ) : (
                <ul className="space-y-3 text-sm">
                  {printers.map((p, i) => {
                    const isDefault =
                      defaultPrinter?.vendorId === p.vendorId &&
                      defaultPrinter?.productId === p.productId;

                    return (
                      <li
                        key={i}
                        className="p-3 rounded-md border bg-background flex flex-col gap-2"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="font-medium">
                              {p.manufacturer || t("unknown")} –{" "}
                              {p.product || t("unknown")}
                            </span>

                            <div className="text-xs text-muted-foreground">
                              Vendor: {p.vendorId} | Product: {p.productId}
                            </div>
                          </div>

                          {isDefault ? (
                            <div className="flex items-center gap-1 text-green-700 font-semibold text-xs">
                              <Star className="w-4 h-4 fill-green-600" />
                              {t("default_label")}
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleSetDefault(p)}
                            >
                              <Star className="w-4 h-4 mr-1" />
                              {t("use_default")}
                            </Button>
                          )}
                        </div>

                        {p.isThermalPrinter && (
                          <span className="text-xs text-green-700 font-semibold">
                            {t("thermal_detected")}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* TEST PRINT */}
        {status === "online" && (
          <div className="flex justify-end">
            <Button onClick={handleTestPrint}>{t("test_print")}</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
