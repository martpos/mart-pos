"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Power, Printer, ServerOff, Star } from "lucide-react";
import { useEffect, useState } from "react";

interface PrinterInfo {
  vendorId: number;
  productId: number;
  manufacturer: string | null;
  product: string | null;
  serial: string | null;
  isThermalPrinter: boolean;
}

export function PrinterAgentCard() {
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

  // ======================================================
  //  ESTADO GLOBAL
  // ======================================================
  async function loadStatus() {
    try {
      const res = await fetch(`${API}/agent/status`, {
        signal: AbortSignal.timeout(1800),
      });
      const data = await res.json();

      setStatus(data.enabled ? "online" : "offline");
      return true;
    } catch {
      setStatus("error");
      return false;
    }
  }

  // ======================================================
  //  IMPRESORAS (solo si vivo)
  // ======================================================
  async function loadPrinters() {
    if (status === "error") return;

    setLoading(true);
    try {
      const res = await fetch(`${API}/printers`);
      const data = await res.json();
      setPrinters(data.ok ? data.printers : []);
    } catch {
      setStatus("error");
      setPrinters([]);
    }
    setLoading(false);
  }

  async function loadDefaultPrinter() {
    if (status === "error") return;
    try {
      const res = await fetch(`${API}/printer/default`);
      const data = await res.json();
      if (data.ok) setDefaultPrinter(data.defaultPrinter || null);
    } catch {}
  }

  // ======================================================
  //  CAMBIAR DEFAULT
  // ======================================================
  async function handleSetDefault(p: PrinterInfo) {
    if (status !== "online") return;

    try {
      await fetch(`${API}/printer/default`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: p.vendorId,
          productId: p.productId,
        }),
      });

      setDefaultPrinter({
        vendorId: p.vendorId,
        productId: p.productId,
      });
    } catch {
      setStatus("error");
    }
  }

  // ======================================================
  //  ENCENDER / APAGAR MP CORE
  // ======================================================
  async function toggleAgent() {
    if (status === "error") return;

    setToggling(true);

    const endpoint = status === "online" ? "/agent/off" : "/agent/on";

    try {
      const res = await fetch(`${API}${endpoint}`, { method: "POST" });
      const data = await res.json();
      setStatus(data.enabled ? "online" : "offline");
    } catch {
      setStatus("error");
    }

    setToggling(false);
  }

  // ======================================================
  //  TICKET TEST
  // ======================================================
  async function handleTestPrint() {
    if (status !== "online") return;

    try {
      await fetch(`${API}/print-test`);
    } catch {
      setStatus("error");
    }
  }

  // ======================================================
  //  INIT
  // ======================================================
  async function init() {
    const alive = await loadStatus(); // esperar SIEMPRE

    if (!alive) return;

    await loadPrinters();
    await loadDefaultPrinter();
  }

  useEffect(() => {
    init();
  }, []);

  // ======================================================
  //  UI
  // ======================================================
  return (
    <Card>
      <CardContent className="space-y-6 pt-6">
        {/* ------------------------------------------- */}
        {/* ENCABEZADO */}
        {/* ------------------------------------------- */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Printer className="w-5 h-5 text-primary" />
          </div>

          <div>
            <h2 className="text-xl font-semibold">MP CORE</h2>
            <p className="text-sm text-muted-foreground">
              Estado del servicio local
            </p>
          </div>

          {/* Ocultar totalmente si error */}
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
              {status === "online" ? "Apagar" : "Encender"}
            </Button>
          )}
        </div>

        {/* ------------------------------------------- */}
        {/* ESTADO GLOBAL: ERROR (UI bloqueada) */}
        {/* ------------------------------------------- */}
        {status === "error" && (
          <div className="p-5 border rounded-lg bg-neutral-50 text-neutral-700 text-sm space-y-4">
            <div className="flex items-start gap-3">
              <ServerOff className="w-5 h-5 text-neutral-500 mt-0.5" />

              <div className="flex-1 space-y-2">
                <p className="font-semibold text-neutral-900">
                  MP CORE no está disponible
                </p>

                <p className="text-xs leading-relaxed">
                  No se pudo establecer comunicación con el servicio local. Esto
                  suele ocurrir cuando:
                </p>

                <ul className="text-xs list-disc list-inside space-y-1">
                  <li>MP CORE está cerrado o no se inició correctamente.</li>
                  <li>
                    El servicio local no tiene permisos para acceder a
                    dispositivos USB.
                  </li>
                  <li>MP CORE no está instalado en este equipo.</li>
                </ul>

                <p className="text-xs leading-relaxed">
                  Intenta abrir MP CORE manualmente desde tu equipo. Si MP CORE
                  no está instalado, puedes descargarlo aquí:
                </p>

                <a
                  href="https://martpos.app/mp-core"
                  className="underline text-xs font-medium text-neutral-900"
                  target="_blank"
                >
                  Descargar MP CORE
                </a>
              </div>
            </div>

            <div className="flex justify-end">
              <Button size="sm" variant="outline" onClick={init}>
                Reintentar
              </Button>
            </div>
          </div>
        )}

        {/* ------------------------------------------- */}
        {/* IMPRESORAS (solo si NO error) */}
        {/* ------------------------------------------- */}
        {status !== "error" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-muted-foreground">
                Impresoras detectadas
              </h3>

              <Button
                variant="outline"
                size="sm"
                disabled={loading || status !== "online"}
                onClick={init}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Refrescar"
                )}
              </Button>
            </div>

            <div className="border rounded-lg p-3 bg-muted/10">
              {status !== "online" ? (
                <p className="text-sm text-muted-foreground">
                  MP CORE está apagado.
                </p>
              ) : printers.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No se detectaron impresoras.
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
                              {p.manufacturer || "Desconocido"} –{" "}
                              {p.product || "Desconocido"}
                            </span>

                            <div className="text-xs text-muted-foreground">
                              Vendor: {p.vendorId} | Product: {p.productId}
                            </div>
                          </div>

                          {isDefault ? (
                            <div className="flex items-center gap-1 text-green-700 font-semibold text-xs">
                              <Star className="w-4 h-4 fill-green-600" />
                              Predeterminada
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleSetDefault(p)}
                            >
                              <Star className="w-4 h-4 mr-1" />
                              Usar predeterminada
                            </Button>
                          )}
                        </div>

                        {p.isThermalPrinter && (
                          <span className="text-xs text-green-700 font-semibold">
                            Impresora térmica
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

        {/* ------------------------------------------- */}
        {/* TEST PRINT (solo cuando está online) */}
        {/* ------------------------------------------- */}
        {status === "online" && (
          <div className="flex justify-end">
            <Button onClick={handleTestPrint}>Imprimir ticket de prueba</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
