"use client";

import { useEffect } from "react";
import { toast } from "sonner";

interface ErrorToastHandlerProps {
  message: string;
}

export function ErrorToastHandler({ message }: ErrorToastHandlerProps) {
  useEffect(() => {
    if (message) {
      toast.error("Error", {
        description: message,
      });
    }
  }, [message]);

  return null;
}
