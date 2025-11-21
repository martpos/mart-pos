"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Printer, Power, Star } from "lucide-react";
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
  const [status, setStatus] = useState<"online" | "offline">("offline");
  const [loading, setLoading] = useState(false);
  const [toggling, setToggling] = useState(false);

  const [printers, setPrinters] = useState<PrinterInfo[]>([]);
  const [defaultPrinter, setDefaultPrinter] = useState<{
    vendorId: number;
    productId: number;
  } | null>(null);

  const API = "http://localhost:3300";

  // ===================================================
  // Cargar estado del agente
  // ===================================================
  async function loadStatus() {
    try {
      const res = await fetch(`${API}/agent/status`);
      const data = await res.json();
      setStatus(data.enabled ? "online" : "offline");
    } catch {
      setStatus("offline");
    }
  }

  // ===================================================
  // Cargar impresoras
  // ===================================================
  async function loadPrinters() {
    setLoading(true);

    try {
      const res = await fetch(`${API}/printers`);
      const data = await res.json();

      if (data.ok) {
        setPrinters(data.printers);
      } else {
        toast.error("No se pudieron cargar las impresoras");
        setPrinters([]);
      }
    } catch {
      toast.error("Error al comunicar con el agente");
      setPrinters([]);
    }

    setLoading(false);
  }

  // ===================================================
  // Cargar impresora predeterminada
  // ===================================================
  async function loadDefaultPrinter() {
    try {
      const res = await fetch(`${API}/printer/default`);
      const data = await res.json();

      if (data.ok) {
        setDefaultPrinter(data.defaultPrinter || null);
      }
    } catch {
      // No error visible para no molestar al usuario
    }
  }

  // ===================================================
  // Establecer una impresora como predeterminada
  // ===================================================
  async function handleSetDefault(p: PrinterInfo) {
    if (status === "offline") {
      toast.error("El agente está apagado");
      return;
    }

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

      if (data.ok) {
        setDefaultPrinter({
          vendorId: p.vendorId,
          productId: p.productId,
        });

        toast.success(`Impresora predeterminada: ${p.product}`);
      } else {
        toast.error(data.error || "No se pudo establecer");
      }
    } catch {
      toast.error("Error al comunicar con el agente");
    }
  }

  // ===================================================
  // Encender / Apagar Agente
  // ===================================================
  async function toggleAgent() {
    setToggling(true);

    const endpoint = status === "online" ? "/agent/off" : "/agent/on";

    try {
      const res = await fetch(`${API}${endpoint}`, { method: "POST" });
      const data = await res.json();

      if (data.ok) {
        setStatus(data.enabled ? "online" : "offline");
        toast.success(data.enabled ? "Agente encendido" : "Agente apagado");
      } else {
        toast.error(data.error || "No se pudo cambiar el estado");
      }
    } catch {
      toast.error("No se pudo comunicar con el agente");
    }

    setToggling(false);
  }

  // ===================================================
  // Print Test
  // ===================================================
  async function handleTestPrint() {
    if (status === "offline") {
      toast.error("El agente está apagado");
      return;
    }

    if (printers.length === 0) {
      toast.error("No hay impresoras detectadas");
      return;
    }

    try {
      const res = await fetch(`${API}/print-test`);
      const data = await res.json();

      if (!data.ok) toast.error(data.error);
      else toast.success("Ticket impreso correctamente");
    } catch {
      toast.error("El agente no responde");
    }
  }

  useEffect(() => {
    loadStatus();
    loadPrinters();
    loadDefaultPrinter();
  }, []);

  // ===================================================
  // UI
  // ===================================================
  return (
    <Card>
      <CardContent className="space-y-6 pt-6">
        {/* -------------------- HEADER -------------------- */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Printer className="w-5 h-5 text-primary" />
          </div>

          <div>
            <h2 className="text-xl font-semibold">Mart POS Printer Agent</h2>
            <p className="text-sm text-muted-foreground">
              Estado y configuración del agente de impresión
            </p>
          </div>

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
        </div>

        {/* -------------------- IMPRESORAS -------------------- */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">
              Impresoras Detectadas
            </h3>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                loadPrinters();
                loadDefaultPrinter();
              }}
              disabled={loading || status === "offline"}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Refrescar"
              )}
            </Button>
          </div>

          <div className="border rounded-lg p-3 bg-muted/10">
            {printers.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {status === "offline"
                  ? "El agente está apagado"
                  : "No se detectaron impresoras"}
              </p>
            ) : (
              <ul className="space-y-3 text-sm">
                {printers.map((p, i) => {
                  const isDefault =
                    defaultPrinter &&
                    defaultPrinter.vendorId === p.vendorId &&
                    defaultPrinter.productId === p.productId;

                  return (
                    <li
                      key={i}
                      className="p-3 rounded-md border bg-background flex flex-col gap-2"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-medium">
                            {p.manufacturer || "Unknown"} –{" "}
                            {p.product || "Unknown"}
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
                            disabled={status === "offline"}
                          >
                            <Star className="w-4 h-4 mr-1" />
                            Usar como predeterminada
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

        {/* -------------------- IMPRIMIR -------------------- */}
        <div className="flex justify-end">
          <Button onClick={handleTestPrint} disabled={status === "offline"}>
            Imprimir ticket de prueba
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
