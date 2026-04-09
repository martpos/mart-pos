"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { usePOSSession } from "@features/pos";
import { IconBackspace, IconExternalLink, IconTrash } from "@tabler/icons-react";
import { motion, useAnimationControls } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  DialogClose,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { clearPosEmployeeSessionAction } from "@features/employees";
import { clearActiveStoreSessionAction } from "@features/stores";
import { Loader2 } from "lucide-react";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
const HELP_HINT_THRESHOLD = 3;
const SHOW_LOGOUT_LINK_THRESHOLD = 5;

export function POSLockOverlay({
  currentEmployee,
}: {
  currentEmployee?: { id?: string } | null;
}) {
  const { t } = useTranslation("app-sell");
  const { t: tCommon } = useTranslation("app-common");
  const params = useParams();
  const router = useRouter();
  const lang = Array.isArray(params?.lang)
    ? params.lang[0]
    : (params?.lang as string | undefined) || "es";
  const {
    unlockWithPin,
    currentEmployee: sessionEmployee,
    requiresPinLock,
  } = usePOSSession();
  const [pin, setPin] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isHelpDialogOpen, setIsHelpDialogOpen] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const controls = useAnimationControls();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const canSubmit = useMemo(() => pin.length === 6, [pin.length]);
  const shouldShow = requiresPinLock && !(sessionEmployee ?? currentEmployee);

  const animateError = async (clearPin = false) => {
    if (clearPin) {
      setPin("");
    }
    await controls.start({
      x: [0, -8, 8, -6, 6, -3, 3, 0],
      transition: { duration: 0.42, ease: "easeInOut" },
    });
  };

  const handleUnlock = async () => {
    if (isSubmitting) return;
    if (!canSubmit) {
      await animateError();
      return;
    }

    setIsSubmitting(true);
    const result = await unlockWithPin(pin);

    if (!result.ok) {
      setFailedAttempts((prev) => prev + 1);
      await animateError(true);
      setIsSubmitting(false);
      return;
    }

    setPin("");
    setFailedAttempts(0);
    setIsSubmitting(false);
  };

  useEffect(() => {
    setPin("");
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(pointer: fine) and (hover: hover)");
    const updateDesktop = () => setIsDesktop(mediaQuery.matches);
    updateDesktop();

    mediaQuery.addEventListener("change", updateDesktop);
    return () => mediaQuery.removeEventListener("change", updateDesktop);
  }, []);

  useEffect(() => {
    if (pin.length !== 6 || isSubmitting) return;
    handleUnlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin, isSubmitting]);

  useEffect(() => {
    if (!shouldShow || !isDesktop) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [shouldShow, isDesktop]);

  useEffect(() => {
    if (!shouldShow || !isDesktop) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (isSubmitting) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const digit = event.key.match(/^\d$/)?.[0] ?? null;
      if (digit) {
        event.preventDefault();
        setPin((prev) => (prev.length < 6 ? prev + digit : prev));
        inputRef.current?.focus();
        return;
      }

      if (event.key === "Backspace") {
        event.preventDefault();
        setPin((prev) => prev.slice(0, -1));
        inputRef.current?.focus();
        return;
      }

      const isDeleteKey =
        event.key === "Delete" ||
        event.key === "Del" ||
        event.key === "Clear" ||
        event.code === "Delete";

      if (isDeleteKey || event.key === "Escape") {
        event.preventDefault();
        setPin("");
        inputRef.current?.focus();
        return;
      }

      if (event.key.length === 1) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [shouldShow, isDesktop, isSubmitting]);

  useEffect(() => {
    if (!shouldShow) return;
    setPin("");
    setIsSubmitting(false);
    setFailedAttempts(0);
  }, [shouldShow]);

  const handleInputValue = (value: string) => {
    if (!shouldShow || isSubmitting) return;
    const sanitized = value.replace(/\D/g, "").slice(0, 6);
    setPin(sanitized);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      const supabase = createClient();
      await clearClientPOSData();
      await Promise.allSettled([
        clearPosEmployeeSessionAction(),
        clearActiveStoreSessionAction(),
      ]);
      await supabase.auth.signOut();
      setIsLogoutDialogOpen(false);
      router.replace(`/${lang}/login`);
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      {shouldShow && (
        <>
          <Dialog open={shouldShow} onOpenChange={() => {}}>
            <DialogContent
              className="w-full max-w-sm sm:max-w-sm rounded-md border border-border/50 bg-card p-6 z-[120]"
              overlayClassName="z-[119] bg-background/80 backdrop-blur-sm"
              showCloseButton={false}
              onEscapeKeyDown={(event) => event.preventDefault()}
              onInteractOutside={(event) => event.preventDefault()}
              onOpenAutoFocus={(event) => event.preventDefault()}
              onMouseDown={() => {
                if (isDesktop) inputRef.current?.focus();
              }}
              onMouseDownCapture={() => {
                if (isDesktop) inputRef.current?.focus();
              }}
            >
              {isDesktop && (
                <input
                  ref={inputRef}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="one-time-code"
                  value={pin}
                  onChange={(event) => handleInputValue(event.target.value)}
                  onKeyDown={(event) => {
                    const isDeleteKey =
                      event.key === "Delete" ||
                      event.key === "Del" ||
                      event.key === "Clear" ||
                      event.code === "Delete";

                    if (event.key === "Escape" || isDeleteKey) {
                      event.preventDefault();
                      setPin("");
                      return;
                    }

                    if (
                      event.key.length === 1 &&
                      !/^\d$/.test(event.key) &&
                      !event.metaKey &&
                      !event.ctrlKey &&
                      !event.altKey
                    ) {
                      event.preventDefault();
                    }
                  }}
                  className="sr-only"
                  aria-hidden="true"
                  tabIndex={-1}
                />
              )}

              <motion.div animate={controls}>
                <DialogHeader className="space-y-2 text-center">
                  <DialogTitle className="text-md font-semibold tracking-tight text-center">
                    {t("lockOverlay.title")}
                  </DialogTitle>
                  <DialogDescription className="text-sm text-muted-foreground text-center">
                    {t("lockOverlay.description")}
                  </DialogDescription>
                </DialogHeader>

                <div className="mt-6 flex justify-center">
                  <div className="flex items-center gap-5">
                    {Array.from({ length: 6 }).map((_, index) => {
                      const filled = index < pin.length;
                      return (
                        <div
                          key={index}
                          className={cn(
                            "h-2.5 w-2.5 rounded-full transition-all duration-150",
                            filled
                              ? "bg-foreground scale-100"
                              : "bg-border scale-90",
                          )}
                          aria-hidden="true"
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3">
                  {KEYS.slice(0, 9).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setPin((prev) => (prev.length < 6 ? prev + key : prev));
                        if (isDesktop) inputRef.current?.focus();
                      }}
                      className="h-12 rounded-md border border-border/60 text-sm font-medium transition-transform duration-100 bg-background hover:bg-muted cursor-pointer active:scale-110"
                    >
                      {key}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setPin("");
                      if (isDesktop) inputRef.current?.focus();
                    }}
                    aria-label={t("lockOverlay.clearPin")}
                    className="h-12 rounded-md text-xs font-medium text-muted-foreground transition-transform duration-100 hover:bg-muted active:scale-110"
                  >
                    <IconTrash className="mx-auto size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPin((prev) => (prev.length < 6 ? prev + KEYS[9] : prev));
                      if (isDesktop) inputRef.current?.focus();
                    }}
                    className="h-12 rounded-md border border-border/60 text-sm font-medium transition-transform duration-100 bg-background hover:bg-muted cursor-pointer active:scale-110"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPin((prev) => prev.slice(0, -1));
                      if (isDesktop) inputRef.current?.focus();
                    }}
                    aria-label={t("lockOverlay.deleteLastDigit")}
                    className="h-12 rounded-md text-xs font-medium text-muted-foreground transition-transform duration-100 hover:bg-muted active:scale-110"
                  >
                    <IconBackspace className="mx-auto size-4" />
                  </button>
                </div>
                {failedAttempts >= HELP_HINT_THRESHOLD && (
                  <div className="mt-4 text-center">
                    <button
                      type="button"
                      className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
                      onClick={() => setIsHelpDialogOpen(true)}
                    >
                      {t("lockOverlay.forgotPin", {
                        defaultValue: "Olvidaste tu PIN?",
                      })}
                    </button>
                  </div>
                )}
              </motion.div>
            </DialogContent>
          </Dialog>
          <Dialog open={isHelpDialogOpen} onOpenChange={setIsHelpDialogOpen}>
            <DialogContent
              className="sm:max-w-md z-[131]"
              overlayClassName="z-[130]"
            >
              <DialogHeader>
                <DialogTitle>
                  {t("lockOverlay.pinHelpTitle", {
                    defaultValue: "Como recuperar acceso",
                  })}
                </DialogTitle>
                <DialogDescription>
                  {t("lockOverlay.pinHelpBody", {
                    defaultValue:
                      "Si necesitas cambiar tu PIN, inicia sesion en tu cuenta desde otro dispositivo y elige la opcion Administracion. Desde alli podras gestionar tu PIN. Si eres empleado, entra con tu propia cuenta para cambiar tu PIN.",
                  })}
                </DialogDescription>
              </DialogHeader>
              <div className="pt-1 space-y-2">
                <Button asChild variant="link" size="sm" className="px-0">
                  <Link
                    href={`/${lang}/blog/recuperar-pin-martpos`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("lockOverlay.readMore", {
                      defaultValue: "Leer más",
                    })}
                    <IconExternalLink className="size-3.5" />
                  </Link>
                </Button>
                {failedAttempts >= SHOW_LOGOUT_LINK_THRESHOLD ? (
                  <div>
                    <button
                      type="button"
                      className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
                      onClick={() => {
                        setIsHelpDialogOpen(false);
                        setIsLogoutDialogOpen(true);
                      }}
                    >
                      {t("lockOverlay.logoutLink", {
                        defaultValue:
                          "Aun no puedes recuperar tu PIN? Cierra sesion aqui.",
                      })}
                    </button>
                  </div>
                ) : null}
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
            <DialogContent
              className="sm:max-w-md z-[133]"
              overlayClassName="z-[132]"
            >
              <DialogHeader>
                <DialogTitle>
                  {t("lockOverlay.logoutConfirmTitle", {
                    defaultValue: "Cerrar sesion en este dispositivo?",
                  })}
                </DialogTitle>
                <DialogDescription>
                  {t("lockOverlay.logoutConfirmBody", {
                    defaultValue:
                      "Esta accion cerrara la sesion actual y te llevara al inicio de sesion.",
                  })}
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <DialogClose asChild>
                  <Button variant="outline" disabled={isLoggingOut}>
                    {tCommon("actions.cancel", { defaultValue: "Cancelar" })}
                  </Button>
                </DialogClose>
                <Button
                  variant="destructive"
                  disabled={isLoggingOut}
                  onClick={() => {
                    void handleLogout();
                  }}
                >
                  {isLoggingOut ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      {t("lockOverlay.loggingOut", {
                        defaultValue: "Cerrando sesion...",
                      })}
                    </>
                  ) : (
                    t("lockOverlay.logoutAction", {
                      defaultValue: "Cerrar sesion",
                    })
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}
    </>
  );
}
