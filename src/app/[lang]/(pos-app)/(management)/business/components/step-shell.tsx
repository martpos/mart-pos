import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export function StepShell({
  children,
  onBack,
  submitLabel,
  isSubmitting,
}: {
  children: React.ReactNode;
  onBack?: () => void;
  submitLabel: string;
  isSubmitting?: boolean;
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4">{children}</div>
      <div className="flex gap-2">
        {onBack ? (
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            disabled={isSubmitting}
          >
            Atrás
          </Button>
        ) : null}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Guardando…
            </span>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </div>
  );
}
