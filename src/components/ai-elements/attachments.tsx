"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  IconFile,
  IconFileText,
  IconMusic,
  IconPhoto,
  IconPlayerPlay,
  IconWorld,
  IconX,
} from "@tabler/icons-react";
import * as React from "react";

export type AttachmentLike = {
  id: string;
  filename?: string | null;
  mediaType?: string | null;
  url?: string | null;
  title?: string | null;
};

type AttachmentContextValue = {
  data: AttachmentLike;
  onRemove?: () => void;
};

const AttachmentContext = React.createContext<AttachmentContextValue | null>(
  null,
);

function useAttachmentContext() {
  const context = React.useContext(AttachmentContext);
  if (!context) {
    throw new Error("Attachment components must be used inside <Attachment />");
  }
  return context;
}

export function getMediaCategory(data?: AttachmentLike | null) {
  const mediaType = String(data?.mediaType ?? "").toLowerCase();

  if (mediaType.startsWith("image/")) return "image";
  if (mediaType.startsWith("video/")) return "video";
  if (mediaType.startsWith("audio/")) return "audio";
  if (mediaType.includes("html")) return "source";
  if (mediaType) return "document";
  return "unknown";
}

export function getAttachmentLabel(data?: AttachmentLike | null) {
  return data?.filename || data?.title || "Attachment";
}

export function Attachments({
  className,
  variant = "grid",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "grid" | "inline" | "list";
}) {
  return (
    <div
      className={cn(
        variant === "grid" && "grid grid-cols-2 gap-2 sm:grid-cols-3",
        variant === "inline" && "flex flex-wrap gap-2",
        variant === "list" && "flex flex-col gap-2",
        className,
      )}
      data-variant={variant}
      {...props}
    />
  );
}

export function Attachment({
  children,
  data,
  onRemove,
  className,
  align = "start",
}: React.PropsWithChildren<{
  data: AttachmentLike;
  onRemove?: () => void;
  className?: string;
  align?: "start" | "center" | "end";
}>) {
  return (
    <AttachmentContext.Provider value={{ data, onRemove }}>
      <Card
        className={cn(
          "overflow-hidden border-border/70 bg-background/80",
          align === "center" && "items-center",
          className,
        )}
      >
        {children}
      </Card>
    </AttachmentContext.Provider>
  );
}

function AttachmentIcon({ category }: { category: ReturnType<typeof getMediaCategory> }) {
  if (category === "image") return <IconPhoto className="size-4" />;
  if (category === "video") return <IconPlayerPlay className="size-4" />;
  if (category === "audio") return <IconMusic className="size-4" />;
  if (category === "source") return <IconWorld className="size-4" />;
  if (category === "document") return <IconFileText className="size-4" />;
  return <IconFile className="size-4" />;
}

export function AttachmentPreview({ className }: { className?: string }) {
  const { data } = useAttachmentContext();
  const category = getMediaCategory(data);
  const label = getAttachmentLabel(data);

  if (category === "image" && data.url) {
    return (
      <div className={cn("relative aspect-video w-full bg-muted", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={data.url}
          alt={label}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex aspect-video w-full items-center justify-center bg-muted text-muted-foreground",
        className,
      )}
    >
      <AttachmentIcon category={category} />
    </div>
  );
}

export function AttachmentInfo({ className }: { className?: string }) {
  const { data } = useAttachmentContext();
  const label = getAttachmentLabel(data);

  return (
    <div className={cn("flex min-w-0 flex-1 flex-col gap-0.5 p-3", className)}>
      <span className="truncate text-sm font-medium">{label}</span>
      {data.mediaType ? (
        <span className="truncate text-xs text-muted-foreground">
          {data.mediaType}
        </span>
      ) : null}
    </div>
  );
}

export function AttachmentRemove({ className }: { className?: string }) {
  const { onRemove } = useAttachmentContext();

  if (!onRemove) return null;

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn(
        "absolute right-2 top-2 z-10 size-7 rounded-full bg-background/80",
        className,
      )}
      onClick={onRemove}
      aria-label="Remove attachment"
    >
      <IconX className="size-4" />
    </Button>
  );
}

export function AttachmentEmpty({
  className,
  children = "No attachments",
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-dashed p-4 text-sm text-muted-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}
