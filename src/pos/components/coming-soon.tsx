"use client";

import { Button } from "@/components/ui/button";
import { Bell, Check, Loader2, Store } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface ComingSoonProps {
  title: string;
  description?: string;
  features?: string[];
  onNotify?: () => Promise<void>;
  storeUrl?: string;
}

export function ComingSoon({
  title,
  description = "Esta funcionalidad estará disponible próximamente.",
  features = [],
  onNotify,
  storeUrl = "/store/dashboard",
}: ComingSoonProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  const handleNotify = async () => {
    if (status === "loading") return;

    setStatus("loading");
    try {
      if (onNotify) {
        await onNotify();
      } else {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
      setStatus("success");
    } catch {
      setStatus("idle");
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Header con icono animado */}
        <div className="mb-6 text-center">
          <h2 className="mb-2 text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          <p className="text-sm text-balance leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        {/* Features con diseño mejorado */}
        {features.length > 0 && (
          <div className="mb-8 rounded-xl border border-border bg-muted/30 p-4">
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Lo que viene
            </p>
            <ul className="space-y-3">
              {features.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
                    <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  </div>

                  <span className="text-sm text-foreground">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Botones de acción */}
        <div className="space-y-3">
          {status === "success" ? (
            <div className="flex h-10 items-center justify-center gap-2 rounded-md bg-emerald-500/15 py-3.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500">
                <Check className="h-3 w-3 text-white" />
              </div>
              <span>Te notificaremos cuando esté listo</span>
            </div>
          ) : (
            <Button
              onClick={handleNotify}
              disabled={status === "loading"}
              className="h-11 w-full gap-2 bg-primary text-primary-foreground shadow-md hover:shadow-lg"
            >
              {status === "loading" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Bell className="h-4 w-4" />
              )}
              Notifícame cuando esté listo
            </Button>
          )}

          <Button
            variant="outline"
            className="h-11 w-full gap-2 bg-transparent"
            asChild
          >
            <Link href={storeUrl}>
              <Store className="h-4 w-4" />
              Volver a la tienda
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
