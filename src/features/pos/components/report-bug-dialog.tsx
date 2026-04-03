"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { useStore } from "@features/stores";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const REPORT_TYPES = ["bug", "feedback", "feature_request", "complaint"] as const;
type ReportType = (typeof REPORT_TYPES)[number];

const MOODS = [
  { value: 1, emoji: "😢" },
  { value: 2, emoji: "😕" },
  { value: 3, emoji: "😐" },
  { value: 4, emoji: "🙂" },
  { value: 5, emoji: "😄" },
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReportBugDialog({ open, onOpenChange }: Props) {
  const { t } = useTranslation("app-sidebar");
  const activeStoreId = useStore((state) => state.activeStore?.id);

  const [type, setType] = React.useState<ReportType>("bug");
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [mood, setMood] = React.useState<number | null>(null);
  const [loading, setLoading] = React.useState(false);

  function reset() {
    setType("bug");
    setTitle("");
    setDescription("");
    setMood(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.rpc("submit_report", {
        p_type: type,
        p_title: title.trim(),
        p_description: description.trim(),
        p_store_id: activeStoreId ?? undefined,
        p_mood: mood ?? undefined,
      });

      if (error) throw error;

      toast.success(t("report.toasts.submitSuccess"));
      reset();
      onOpenChange(false);
    } catch (err: any) {
      console.error("[submit_report]", {
        message: err?.message,
        code: err?.code,
        details: err?.details,
        hint: err?.hint,
        raw: err,
      });
      toast.error(t("report.toasts.submitError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!loading) onOpenChange(v);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("report.title")}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="report-type">{t("report.fields.type")}</Label>
            <Select
              value={type}
              onValueChange={(v) => setType(v as ReportType)}
            >
              <SelectTrigger id="report-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REPORT_TYPES.map((rt) => (
                  <SelectItem key={rt} value={rt}>
                    {t(`report.types.${rt}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="report-title">{t("report.fields.title")}</Label>
            <Input
              id="report-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("report.placeholders.title")}
              maxLength={120}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="report-description">
              {t("report.fields.description")}
            </Label>
            <Textarea
              id="report-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("report.placeholders.description")}
              rows={4}
              maxLength={2000}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>{t("report.fields.mood")}</Label>
            <div className="flex gap-2">
              {MOODS.map(({ value, emoji }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMood(mood === value ? null : value)}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-lg border text-xl transition-colors",
                    mood === value
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background hover:bg-muted",
                  )}
                  aria-label={`${value}`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              {t("report.actions.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={loading || !title.trim() || !description.trim()}
            >
              {loading ? t("report.actions.submitting") : t("report.actions.submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
