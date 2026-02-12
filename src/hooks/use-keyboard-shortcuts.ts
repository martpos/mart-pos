import { useEffect } from "react";

type ShortcutHandler = (event: KeyboardEvent, isEditable: boolean) => void;

export function useKeyboardShortcuts(handlers: ShortcutHandler[]) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      handlers.forEach((handler) => handler(event, isEditable!));
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlers]);
}
