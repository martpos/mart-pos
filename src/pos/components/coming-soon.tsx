"use client";

import { Button } from "@/components/ui/button";
import { Bell, Check, Loader2, Store, ArrowLeft } from "lucide-react";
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
      <div className="w-full max-w-lg rounded-xl border border-border bg-card p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              {title}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
          <Button variant="ghost" size="icon" asChild>
            <Link href={storeUrl} aria-label="Volver">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {features.length > 0 && (
          <div className="mt-5 border-t border-border/60 pt-4">
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Próximamente
            </div>
            <ul className="mt-3 space-y-2">
              {features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2">
                  <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
                    <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <span className="text-sm text-foreground">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 flex items-center gap-3">
          {status === "success" ? (
            <div className="flex flex-1 items-center justify-center gap-2 rounded-md bg-emerald-500/15 py-2.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500">
                <Check className="h-3 w-3 text-white" />
              </div>
              <span>Te notificaremos cuando esté listo</span>
            </div>
          ) : (
            <Button
              onClick={handleNotify}
              disabled={status === "loading"}
              className="h-10 flex-1 gap-2"
            >
              {status === "loading" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Bell className="h-4 w-4" />
              )}
              Notifícame
            </Button>
          )}
          <Button variant="outline" className="h-10 gap-2" asChild>
            <Link href={storeUrl}>
              <Store className="h-4 w-4" />
              Volver
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
