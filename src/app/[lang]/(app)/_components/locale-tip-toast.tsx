"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { IconInfoCircle } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

type LocaleTipToastProps = {
  toastId: string | number;
  message: string;
  actionLabel: string;
  dismissLabel: string;
  countdownSeconds?: number;
  onAction: () => void;
  onDismiss: () => void;
};

export function LocaleTipToast({
  toastId,
  message,
  actionLabel,
  dismissLabel,
  countdownSeconds = 10,
  onAction,
  onDismiss,
}: LocaleTipToastProps) {
  const [count, setCount] = useState(countdownSeconds);
  const onActionRef = useRef(onAction);

  useEffect(() => {
    onActionRef.current = onAction;
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setCount((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          toast.dismiss(toastId);
          setTimeout(() => onActionRef.current(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [toastId]);

  const handleAction = () => {
    toast.dismiss(toastId);
    onAction();
  };

  const handleDismiss = () => {
    toast.dismiss(toastId);
    onDismiss();
  };

  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-lg border bg-background p-4 shadow-lg">
      <div className="flex items-start gap-3">
        <IconInfoCircle className="mt-0.5 size-4 shrink-0 text-blue-500" />
        <p className="text-sm leading-snug text-foreground">{message}</p>
      </div>
      <div className="flex items-center justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={handleDismiss}>
          {dismissLabel}
        </Button>
        <Button size="sm" onClick={handleAction}>
          {actionLabel} ({count})
        </Button>
      </div>
    </div>
  );
}
