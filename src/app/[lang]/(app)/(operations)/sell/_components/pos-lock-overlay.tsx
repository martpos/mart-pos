"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { usePOSSession } from "@/pos/hooks/use-pos-session";
import { IconBackspace, IconTrash } from "@tabler/icons-react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

export function POSLockOverlay({
  currentEmployee,
}: {
  currentEmployee?: { id?: string } | null;
}) {
  const { unlockWithPin } = usePOSSession();
  const [pin, setPin] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const controls = useAnimationControls();

  const canSubmit = useMemo(() => pin.length === 6, [pin.length]);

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
      await animateError(true);
      setIsSubmitting(false);
      return;
    }

    setPin("");
    setIsSubmitting(false);
  };

  useEffect(() => {
    if (pin.length !== 6 || isSubmitting) return;
    handleUnlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin, isSubmitting]);

  const shouldShow = !currentEmployee;

  return (
    <AnimatePresence initial={false}>
      {shouldShow && (
        <motion.div
          className="fixed inset-0 select-none z-[120] flex items-center justify-center bg-background/95 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="w-full max-w-sm rounded-2xl border border-border/50 bg-card p-6 shadow-lg"
          >
            <motion.div animate={controls}>
              <div className="space-y-2 text-center">
                <div className="text-md font-semibold tracking-tight">
                  Ingresa tu PIN
                </div>
                <p className="text-sm text-muted-foreground">
                  Ingresa el PIN de empleado para continuar
                </p>
              </div>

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
                    onClick={() =>
                      setPin((prev) => (prev.length < 6 ? prev + key : prev))
                    }
                    className="h-12 rounded-md border border-border/60 text-sm font-medium transition-transform duration-100 hover:bg-muted active:scale-110"
                  >
                    {key}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPin("")}
                  aria-label="Limpiar PIN"
                  className="h-12 rounded-md border border-border/60 text-xs font-medium text-muted-foreground transition-transform duration-100 hover:bg-muted active:scale-110"
                >
                  <IconTrash className="mx-auto size-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPin((prev) => (prev.length < 6 ? prev + KEYS[9] : prev))
                  }
                  className="h-12 rounded-md border border-border/60 text-sm font-medium transition-transform duration-100 hover:bg-muted active:scale-110"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setPin((prev) => prev.slice(0, -1))}
                  aria-label="Borrar último dígito"
                  className="h-12 rounded-md border border-border/60 text-xs font-medium text-muted-foreground transition-transform duration-100 hover:bg-muted active:scale-110"
                >
                  <IconBackspace className="mx-auto size-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
