"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";
import { useStoreDateFormatter } from "@features/stores";
import { useTranslation } from "react-i18next";

type ReportStatus = "open" | "in_review" | "resolved" | "closed";
type ReportType = "bug" | "feedback" | "feature_request" | "complaint";

interface Report {
  id: string;
  type: ReportType;
  title: string;
  description: string;
  mood: number | null;
  status: ReportStatus;
  store_id: string | null;
  created_at: string;
}

const MOODS: Record<number, string> = {
  1: "😢",
  2: "😕",
  3: "😐",
  4: "🙂",
  5: "😄",
};

const STATUS_VARIANTS: Record<ReportStatus, "default" | "secondary" | "outline"> = {
  open: "default",
  in_review: "secondary",
  resolved: "outline",
  closed: "outline",
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MyReportsDialog({ open, onOpenChange }: Props) {
  const { t } = useTranslation("app-sidebar");
  const { formatDateOnly } = useStoreDateFormatter();
  const [reports, setReports] = React.useState<Report[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [cursor, setCursor] = React.useState<string | null>(null);
  const [hasMore, setHasMore] = React.useState(false);

  async function fetchReports(reset: boolean) {
    setLoading(true);
    try {
      const supabase = createClient();
      const params: Record<string, unknown> = { p_limit: 20 };
      if (!reset && cursor) params.p_cursor = cursor;

      const { data, error } = await supabase.rpc("get_my_reports", params);
      if (error) throw error;

      const list: Report[] = data ?? [];
      setReports((prev) => (reset ? list : [...prev, ...list]));
      setHasMore(list.length === 20);
      setCursor(list.length > 0 ? list[list.length - 1].id : null);
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    if (open) {
      setReports([]);
      setCursor(null);
      fetchReports(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("myReports.title")}</DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          {loading && reports.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {t("myReports.loading")}
            </p>
          ) : reports.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {t("myReports.empty")}
            </p>
          ) : (
            <div className="flex flex-col">
              {reports.map((report, i) => (
                <React.Fragment key={report.id}>
                  {i > 0 && <Separator />}
                  <div className="flex flex-col gap-1 py-3 px-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-medium text-sm leading-tight">
                        {report.title}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {report.mood && (
                          <span className="text-base leading-none">
                            {MOODS[report.mood]}
                          </span>
                        )}
                        <Badge variant={STATUS_VARIANTS[report.status]}>
                          {t(`myReports.statuses.${report.status}`)}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{t(`report.types.${report.type}`)}</span>
                      <span>·</span>
                      <span>{formatDateOnly(report.created_at)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {report.description}
                    </p>
                  </div>
                </React.Fragment>
              ))}
              {hasMore && (
                <div className="pt-2 pb-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full"
                    disabled={loading}
                    onClick={() => fetchReports(false)}
                  >
                    {loading ? t("myReports.loadingMore") : t("myReports.loadMore")}
                  </Button>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
