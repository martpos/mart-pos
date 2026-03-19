"use client";

import { Button } from "@/components/ui/button";
import type { DemoStatus } from "@/demo/types";
import { cn } from "@/lib/utils";
import {
  IconChevronLeft,
  IconChevronRight,
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
  IconRotateClockwise2,
} from "@tabler/icons-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

type DemoControlsProps = {
  className?: string;
  status: DemoStatus;
  progress?: number;
  elapsedMs?: number;
  durationMs?: number;
  onPlay: () => void;
  onPause: () => void;
  onRestart: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  onScrub?: (ratio: number) => void;
  playLabel: string;
  pauseLabel: string;
  restartLabel: string;
};

export default function DemoControls({
  className,
  status,
  progress = 0,
  elapsedMs = 0,
  durationMs = 0,
  onPlay,
  onPause,
  onRestart,
  onPrevious,
  onNext,
  onScrub,
  playLabel,
  pauseLabel,
  restartLabel,
}: DemoControlsProps) {
  const isPlaying = status === "playing";
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubProgress, setScrubProgress] = useState<number | null>(null);
  const visibleProgress = scrubProgress ?? Math.max(0, Math.min(1, progress));
  const remainingMs = Math.max(0, durationMs - elapsedMs);

  const getSnappedScrubTarget = useEffectEvent((ratio: number) => {
    if (durationMs <= 0) {
      return { ratio, stepIndex: 0 };
    }

    const totalSeconds = durationMs / 1000;
    const stickyPoints = [
      0,
      0.25,
      0.5,
      0.75,
      1,
      Math.max(0, Math.min(1, 1 / totalSeconds)),
      Math.max(0, Math.min(1, Math.floor(totalSeconds * 0.33) / totalSeconds)),
      Math.max(0, Math.min(1, Math.floor(totalSeconds * 0.66) / totalSeconds)),
    ];

    let snappedRatio = stickyPoints[0];
    let minDistance = Math.abs(stickyPoints[0] - ratio);

    for (const point of stickyPoints) {
      const distance = Math.abs(point - ratio);
      if (distance < minDistance) {
        snappedRatio = point;
        minDistance = distance;
      }
    }

    const stepIndex = Math.max(
      0,
      Math.round(snappedRatio * Math.max(0, durationMs - 1)),
    );

    return {
      ratio: snappedRatio,
      stepIndex,
    };
  });

  const scrubToClientX = useEffectEvent((clientX: number) => {
    const timeline = timelineRef.current;
    if (!timeline) return;

    const rect = timeline.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));

    return getSnappedScrubTarget(ratio);
  });

  useEffect(() => {
    if (!isScrubbing) return;

    const handlePointerMove = (event: PointerEvent) => {
      const target = scrubToClientX(event.clientX);
      if (target) {
        setScrubProgress(target.ratio);
      }
    };

    const handlePointerUp = () => {
      if (scrubProgress !== null) {
        onScrub?.(scrubProgress);
      }
      setIsScrubbing(false);
      setScrubProgress(null);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [isScrubbing, onScrub, scrubProgress]);

  return (
    <div className={cn("z-40! hidden w-full text-white md:block", className)}>
      <div className="pointer-events-auto mb-3">
        <div
          ref={timelineRef}
          className="relative h-2 cursor-pointer overflow-visible rounded-full bg-secondary/75 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.18)] dark:bg-white/28 dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
          onPointerDown={(event) => {
            setIsScrubbing(true);
            const target = scrubToClientX(event.clientX);
            if (target) {
              setScrubProgress(target.ratio);
            }
          }}
          onClick={(event) => {
            if (isScrubbing) return;

            const target = scrubToClientX(event.clientX);
            if (target) {
              onScrub?.(target.ratio);
            }
          }}
        >
          <div
            className="h-full rounded-full bg-black/80 transition-[width] duration-75 linear dark:bg-white/90"
            style={{ width: `${visibleProgress * 100}%` }}
          />
          <div
            className="absolute top-1/2 size-3 -translate-y-1/2 rounded-full bg-black shadow-[0_0_0_4px_rgba(255,255,255,0.18)] transition-[left] duration-75 linear dark:bg-white dark:shadow-[0_0_0_4px_rgba(255,255,255,0.12)]"
            style={{
              left: `calc(${visibleProgress * 100}% - 6px)`,
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="flex items-center justify-start">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={onRestart}
            className="size-10 shrink-0 rounded-full border border-secondary/55 bg-black/72 text-white hover:bg-black/82 hover:text-white dark:border-white/18 dark:bg-white/14 dark:hover:bg-white/22"
            aria-label={restartLabel}
            title={restartLabel}
          >
            <IconRotateClockwise2 className="size-4.5" />
            <span className="sr-only">{restartLabel}</span>
          </Button>
        </div>

        <div className="flex items-center justify-center gap-2">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={onPrevious}
            className="size-10 shrink-0 rounded-full border border-secondary/55 bg-black/72 text-white hover:bg-black/82 hover:text-white dark:border-white/18 dark:bg-white/14 dark:hover:bg-white/22"
            aria-label="Previous step"
            title="Previous step"
          >
            <IconChevronLeft className="size-4.5" />
            <span className="sr-only">Previous step</span>
          </Button>

          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={isPlaying ? onPause : onPlay}
            className="size-11 shrink-0 rounded-full border border-secondary/65 bg-black/80 text-white hover:bg-black/90 hover:text-white dark:border-white/24 dark:bg-white/18 dark:hover:bg-white/26"
            aria-label={isPlaying ? pauseLabel : playLabel}
            title={isPlaying ? pauseLabel : playLabel}
          >
            {isPlaying ? (
              <IconPlayerPauseFilled className="size-5" />
            ) : (
              <IconPlayerPlayFilled className="ml-0.5 size-5" />
            )}
            <span className="sr-only">
              {isPlaying ? pauseLabel : playLabel}
            </span>
          </Button>

          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={onNext}
            className="size-10 shrink-0 rounded-full border border-secondary/55 bg-black/72 text-white hover:bg-black/82 hover:text-white dark:border-white/18 dark:bg-white/14 dark:hover:bg-white/22"
            aria-label="Next step"
            title="Next step"
          >
            <IconChevronRight className="size-4.5" />
            <span className="sr-only">Next step</span>
          </Button>
        </div>

        <div className="flex items-center justify-end">
          <div className="inline-flex h-10 shrink-0 items-center rounded-full border border-secondary/55 bg-black/72 px-3 text-sm tabular-nums text-white dark:border-white/18 dark:bg-white/14">
            <span className="md:hidden">-{formatPlayerTime(remainingMs)}</span>
            <span className="hidden md:inline">
              {formatPlayerTime(elapsedMs)} / {formatPlayerTime(durationMs)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatPlayerTime(durationMs: number) {
  const totalSeconds = Math.max(0, Math.floor(durationMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
