"use client";

import { Button } from "@/components/ui/button";
import { formatMoneyDisplay } from "@/lib/finance/money";
import { IconPencil, IconTrash } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import type { PresentationDraft } from "./presentation-draft-sheet";

function toNumberOrNull(value: unknown) {
  if (value === "" || value === undefined || value === null) return null;
  const numeric = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

export function PresentationDraftCard({
  draft,
  index,
  storeCountry,
  inventoryUnitLabel,
  errorMessage,
  onEdit,
  onRemove,
}: {
  draft: PresentationDraft;
  index: number;
  storeCountry: string;
  inventoryUnitLabel: string;
  errorMessage?: string;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation("app-store-products");
  const quantity = toNumberOrNull(draft.unit_factor);
  const price = toNumberOrNull(draft.price) ?? 0;

  return (
    <div className="space-y-2 rounded-lg border bg-background p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="truncate text-sm font-medium">
            {draft.name || `Presentación #${index + 1}`}
          </p>
          <p className="text-sm text-muted-foreground">
            {formatMoneyDisplay(price, storeCountry)}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {quantity ?? "—"} {inventoryUnitLabel || "unidad"}(s)
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {t("form.fields.barcode")}: {draft.barcode?.trim() || "—"}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onEdit}
            aria-label={t("actions.edit")}
          >
            <IconPencil className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onRemove}
            aria-label={t("actions.delete")}
          >
            <IconTrash className="size-4 text-muted-foreground" />
          </Button>
        </div>
      </div>

      {errorMessage ? (
        <p className="text-sm text-destructive">{errorMessage}</p>
      ) : null}
    </div>
  );
}
