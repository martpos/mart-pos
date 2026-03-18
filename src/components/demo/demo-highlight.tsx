"use client";

import type { DemoHighlightState } from "@/demo/types";

export default function DemoHighlight({
  highlight,
}: {
  highlight: DemoHighlightState;
}) {
  if (!highlight) return null;

  return (
    <div
      className="pointer-events-none absolute rounded-2xl border-2 border-primary/60 bg-primary/10 shadow-[0_0_0_9999px_rgba(255,255,255,0.02)] transition-all duration-200 ease-out"
      style={{
        top: highlight.rect.top - 6,
        left: highlight.rect.left - 6,
        width: highlight.rect.width + 12,
        height: highlight.rect.height + 12,
      }}
    />
  );
}
