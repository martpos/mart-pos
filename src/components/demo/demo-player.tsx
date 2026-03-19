"use client";
import { Button } from "@/components/ui/button";
import { useDemoController } from "@/demo/hooks/use-demo-controller";
import { useTimeline } from "@/demo/hooks/use-timeline";
import type { DemoStatus, DemoTimeline } from "@/demo/types";
import { cn } from "@/lib/utils";
import { IconPlayerPlayFilled } from "@tabler/icons-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

type DemoPlayerProps = {
  timeline: DemoTimeline;
  isActive: boolean;
  activationDelayMs?: number;
  introAnimationMs?: number;
  className?: string;
  baseWidth?: number;
  baseHeight?: number;
  defaultScale?: number;
  padded?: boolean;
  showControls?: boolean;
  onStatusChange?: (status: DemoStatus) => void;
  renderControls?: (controls: {
    status: DemoStatus;
    progress: number;
    elapsedMs: number;
    durationMs: number;
    play: () => void;
    pause: () => void;
    restart: () => void;
  }) => React.ReactNode;
  children: React.ReactNode;
};

export default function DemoPlayer({
  timeline,
  isActive,
  activationDelayMs = 0,
  introAnimationMs = 300,
  className,
  baseWidth = 1275,
  baseHeight = 750,
  defaultScale = 0.9,
  padded = true,
  showControls = true,
  onStatusChange,
  renderControls,
  children,
}: DemoPlayerProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const scaleHostRef = useRef<HTMLDivElement | null>(null);
  const hideControlsTimerRef = useRef<number | null>(null);
  const userPointerDownRef = useRef(false);
  const hasPlayedIntroRef = useRef(false);
  const [scale, setScale] = useState<number | null>(null);
  const [hasPointerActivity, setHasPointerActivity] = useState(false);
  const [isPlaybackReady, setIsPlaybackReady] = useState(
    activationDelayMs === 0,
  );
  const [showIntroAnimation, setShowIntroAnimation] = useState(
    introAnimationMs > 0,
  );
  const resolvedTimeline = useTimeline(timeline);
  const resolvedIsActive = isActive && isPlaybackReady;
  const {
    status,
    progress,
    elapsedMs,
    durationMs,
    play,
    pause,
    restart,
    runnerVersion,
  } = useDemoController({
    rootRef,
    timeline: resolvedTimeline,
    isActive: resolvedIsActive,
  });
  const areControlsVisible =
    showControls &&
    (status === "paused" || status === "completed" || hasPointerActivity);
  const showCenterOverlayButton = status !== "playing";

  useEffect(() => {
    onStatusChange?.(status);
  }, [onStatusChange, status]);

  useEffect(() => {
    if (hasPlayedIntroRef.current || introAnimationMs <= 0) {
      setShowIntroAnimation(false);
      return;
    }

    const introTimer = window.setTimeout(() => {
      hasPlayedIntroRef.current = true;
      setShowIntroAnimation(false);
    }, introAnimationMs);

    return () => window.clearTimeout(introTimer);
  }, [introAnimationMs]);

  useEffect(() => {
    if (!isActive) {
      setIsPlaybackReady(activationDelayMs === 0);
      return;
    }

    if (activationDelayMs === 0) {
      setIsPlaybackReady(true);
      return;
    }

    setIsPlaybackReady(false);

    const playbackTimer = window.setTimeout(() => {
      setIsPlaybackReady(true);
    }, activationDelayMs);

    return () => window.clearTimeout(playbackTimer);
  }, [activationDelayMs, isActive]);

  useEffect(() => {
    if (status === "paused" || status === "completed") {
      if (hideControlsTimerRef.current) {
        window.clearTimeout(hideControlsTimerRef.current);
        hideControlsTimerRef.current = null;
      }
      setHasPointerActivity(true);
      return;
    }

    setHasPointerActivity(false);
  }, [status]);

  useLayoutEffect(() => {
    const host = scaleHostRef.current;
    if (!host) return;

    const updateScale = () => {
      const availableWidth = host.clientWidth;
      setScale(Math.min(1, availableWidth / baseWidth) * defaultScale);
    };

    updateScale();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateScale);
      observer.observe(host);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [baseWidth, defaultScale]);

  useEffect(() => {
    return () => {
      if (hideControlsTimerRef.current) {
        window.clearTimeout(hideControlsTimerRef.current);
      }
    };
  }, []);

  const markPointerActivity = () => {
    if (status === "paused" || status === "completed") {
      setHasPointerActivity(true);
      return;
    }

    setHasPointerActivity(true);

    if (hideControlsTimerRef.current) {
      window.clearTimeout(hideControlsTimerRef.current);
    }

    hideControlsTimerRef.current = window.setTimeout(() => {
      setHasPointerActivity(false);
      hideControlsTimerRef.current = null;
    }, 1200);
  };

  const clearPointerActivity = () => {
    if (status === "paused" || status === "completed") return;

    if (hideControlsTimerRef.current) {
      window.clearTimeout(hideControlsTimerRef.current);
      hideControlsTimerRef.current = null;
    }

    setHasPointerActivity(false);
  };

  return (
    <div
      className={cn(
        "relative w-full transition-all ease-out",
        showIntroAnimation
          ? "translate-y-3 opacity-0"
          : "translate-y-0 opacity-100",
        className,
      )}
      style={{
        transitionDuration: `${introAnimationMs}ms`,
      }}
    >
      <div
        ref={scaleHostRef}
        className={cn("relative w-full", padded ? "p-5!" : "px-4")}
        style={{
          height: `${baseHeight * (scale ?? 1)}px`,
          visibility: scale === null ? "hidden" : "visible",
        }}
      >
        <div
          className={cn("absolute left-1/2 top-0", padded ? "px-10" : "px-0")}
          style={{
            width: `${baseWidth}px`,
            height: `${baseHeight}px`,
            transform: `translateX(-50%) scale(${scale ?? 1})`,
            transformOrigin: "top center",
          }}
        >
          <div className="h-full rounded-3xl bg-linear-to-b from-muted via-muted/95 to-muted/88 p-1">
            <div className="h-full overflow-hidden rounded-[22px] border border-border/80 bg-background">
              <div
                ref={rootRef}
                className="group isolate relative h-full min-h-0 select-none"
                tabIndex={0}
                onMouseEnter={markPointerActivity}
                onMouseMove={markPointerActivity}
                onMouseLeave={clearPointerActivity}
                onPointerDown={() => {
                  userPointerDownRef.current = true;
                }}
                onClick={(event) => {
                  if (!userPointerDownRef.current) {
                    return;
                  }
                  userPointerDownRef.current = false;

                  const target = event.target as HTMLElement | null;
                  if (target?.closest("[data-demo-controls]")) {
                    return;
                  }

                  if (status === "playing") {
                    pause();
                    return;
                  }

                  play();
                }}
                onKeyDown={(event) => {
                  if (event.code !== "Space") return;

                  event.preventDefault();

                  if (status === "playing") {
                    pause();
                    return;
                  }

                  play();
                }}
              >
                {showControls && renderControls ? (
                  <div
                    className={cn(
                      "pointer-events-none absolute inset-0 z-50 hidden items-end transition-opacity duration-200 md:flex",
                      areControlsVisible ? "opacity-100" : "opacity-0",
                    )}
                  >
                    <div
                      className="pointer-events-auto relative w-full"
                      data-demo-controls
                      style={{
                        width: `${Math.max(scale ?? 1, 0.01) * 100}%`,
                        left: "50%",
                        transform: `translateX(-50%) scale(${1 / Math.max(scale ?? 1, 0.01)})`,
                        transformOrigin: "bottom center",
                      }}
                    >
                      <div className="relative w-full px-5 pb-5 pt-4 before:pointer-events-none before:absolute before:inset-x-0 before:bottom-0 before:-top-14 before:bg-linear-to-t before:from-black/40 before:via-black/18 before:to-transparent before:content-['']">
                        {renderControls({
                          status,
                          progress,
                          elapsedMs,
                          durationMs,
                          play,
                          pause,
                          restart,
                        })}
                      </div>
                    </div>
                  </div>
                ) : null}
                {showCenterOverlayButton ? (
                  <div
                    className={cn(
                      "pointer-events-none absolute inset-0 z-50 flex items-center justify-center",
                      showControls ? "md:hidden" : "",
                    )}
                    style={{
                      width: `${Math.max(scale ?? 1, 0.01) * 100}%`,
                      left: "50%",
                      transform: `translateX(-50%) scale(${1 / Math.max(scale ?? 1, 0.01)})`,
                      transformOrigin: "center center",
                    }}
                  >
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      onClick={(event) => {
                        event.stopPropagation();

                        if (status === "completed") {
                          restart();
                          return;
                        }

                        play();
                      }}
                      className="pointer-events-auto size-12 rounded-full border border-secondary/55 bg-black/78 text-white shadow-lg hover:bg-black/88 hover:text-white dark:border-white/18 dark:bg-white/14 dark:hover:bg-white/22"
                      aria-label={
                        status === "completed" ? "Restart demo" : "Play demo"
                      }
                      title={
                        status === "completed" ? "Restart demo" : "Play demo"
                      }
                      data-demo-controls
                    >
                      <IconPlayerPlayFilled className="ml-0.5 size-5!" />
                      <span className="sr-only">
                        {status === "completed"
                          ? "Restart demo"
                          : "Play demo"}
                      </span>
                    </Button>
                  </div>
                ) : null}
                <div className="pointer-events-none h-full">
                  <div key={runnerVersion} className="h-full">
                    {children}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
