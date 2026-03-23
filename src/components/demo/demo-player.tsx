"use client";
import { Button } from "@/components/ui/button";
import { useDemoController } from "@/demo/hooks/use-demo-controller";
import { useTimeline } from "@/demo/hooks/use-timeline";
import type {
  DemoCursorVariant,
  DemoStatus,
  DemoStep,
  DemoTimeline,
} from "@/demo/types";
import { cn } from "@/lib/utils";
import { IconPlayerPlayFilled } from "@tabler/icons-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

function getTargetAnchorPoint(
  rect: DOMRect,
  anchor: string | undefined,
  offsetX: number,
  offsetY: number,
) {
  let x = rect.left + rect.width / 2;
  let y = rect.top + rect.height / 2;

  switch (anchor) {
    case "left-center":
      x = rect.left;
      y = rect.top + rect.height / 2;
      break;
    case "right-center":
      x = rect.right;
      y = rect.top + rect.height / 2;
      break;
    case "top-center":
      y = rect.top;
      break;
    case "bottom-center":
      y = rect.bottom;
      break;
    case "top-left":
      x = rect.left;
      y = rect.top;
      break;
    case "top-right":
      x = rect.right;
      y = rect.top;
      break;
    case "bottom-left":
      x = rect.left;
      y = rect.bottom;
      break;
    case "bottom-right":
      x = rect.right;
      y = rect.bottom;
      break;
    default:
      break;
  }

  return {
    x: x + offsetX,
    y: y + offsetY,
  };
}

function getStableHumanizedOffset(
  key: string,
  variant: DemoCursorVariant,
  stepIndex: number,
  rect: DOMRect,
) {
  const seedSource = `${key}:${variant}:${stepIndex}`;
  let hash = 0;

  for (let index = 0; index < seedSource.length; index += 1) {
    hash = (hash * 31 + seedSource.charCodeAt(index)) >>> 0;
  }

  const normalizedX = ((hash & 0xffff) / 0xffff) * 2 - 1;
  const normalizedY = (((hash >>> 16) & 0xffff) / 0xffff) * 2 - 1;
  const maxOffsetX =
    variant === "text"
      ? Math.min(7, rect.width * 0.08)
      : Math.min(12, rect.width * 0.12);
  const maxOffsetY =
    variant === "text"
      ? Math.min(3, rect.height * 0.08)
      : Math.min(8, rect.height * 0.16);

  return {
    x: normalizedX * maxOffsetX,
    y: normalizedY * maxOffsetY,
  };
}

function getDefaultInteractiveOffset(
  rect: DOMRect,
  variant: DemoCursorVariant,
  element: HTMLElement,
) {
  if (variant === "text") {
    return { x: 0, y: 0 };
  }

  const isButtonLike = Boolean(
    element.matches("button,[data-slot='button']") ||
      element.closest("button,[data-slot='button']"),
  );

  if (isButtonLike) {
    return {
      x: Math.min(2, rect.width * 0.02),
      y: Math.min(7, rect.height * 0.16),
    };
  }

  return { x: 0, y: 0 };
}

type DemoCursorOptions = {
  enabled?: boolean;
  clickPulse?: boolean;
  theme?: "black" | "white";
};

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
  cursor?: boolean | DemoCursorOptions;
  onStatusChange?: (status: DemoStatus) => void;
  onPlaybackChange?: (playback: {
    status: DemoStatus;
    progress: number;
    elapsedMs: number;
    durationMs: number;
  }) => void;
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

const CURSOR_CLICK_SETTLE_DELAY_MS = 240;
const CURSOR_CLICK_PRESS_DURATION_MS = 360;

export default function DemoPlayer({
  timeline,
  isActive,
  activationDelayMs = 0,
  introAnimationMs = 300,
  className,
  baseWidth = 1275,
  baseHeight = 750,
  defaultScale = 1,
  padded = true,
  showControls = true,
  cursor = false,
  onStatusChange,
  onPlaybackChange,
  renderControls,
  children,
}: DemoPlayerProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const scaleHostRef = useRef<HTMLDivElement | null>(null);
  const cursorElementRef = useRef<HTMLDivElement | null>(null);
  const hoveredTargetRef = useRef<HTMLElement | null>(null);
  const hideControlsTimerRef = useRef<number | null>(null);
  const cursorAnimationFrameRef = useRef<number | null>(null);
  const cursorPositionRef = useRef({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  });
  const userPointerDownRef = useRef(false);
  const hasPlayedIntroRef = useRef(false);
  const cursorClickStartTimerRef = useRef<number | null>(null);
  const cursorClickTimerRef = useRef<number | null>(null);
  const [scale, setScale] = useState<number | null>(null);
  const [hasPointerActivity, setHasPointerActivity] = useState(false);
  const [isPlaybackReady, setIsPlaybackReady] = useState(
    activationDelayMs === 0,
  );
  const [showIntroAnimation, setShowIntroAnimation] = useState(
    introAnimationMs > 0,
  );
  const [cursorState, setCursorState] = useState<{
    visible: boolean;
    clicking: boolean;
    variant: DemoCursorVariant;
  }>({
    visible: false,
    clicking: false,
    variant: "arrow",
  });
  const resolvedTimeline = useTimeline(timeline);
  const resolvedIsActive = isActive && isPlaybackReady;
  const { resolvedTheme } = useTheme();
  const cursorConfig =
    typeof cursor === "boolean"
      ? { enabled: cursor, clickPulse: true, theme: undefined as "black" | "white" | undefined }
      : {
          enabled: cursor.enabled ?? true,
          clickPulse: cursor.clickPulse ?? true,
          theme: cursor.theme,
        };
  const resolvedCursorTheme =
    cursorConfig.theme ??
    (resolvedTheme === "dark" ? "white" : "black");
  const cursorAssetBase = `/cursors/apple-${resolvedCursorTheme}`;
  const {
    status,
    progress,
    elapsedMs,
    durationMs,
    currentStepIndex,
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
  const activeStep = resolvedTimeline[currentStepIndex] as DemoStep | undefined;

  useEffect(() => {
    onStatusChange?.(status);
  }, [onStatusChange, status]);

  useEffect(() => {
    onPlaybackChange?.({
      status,
      progress,
      elapsedMs,
      durationMs,
    });
  }, [durationMs, elapsedMs, onPlaybackChange, progress, status]);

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
      if (cursorClickTimerRef.current) {
        window.clearTimeout(cursorClickTimerRef.current);
      }
      if (cursorClickStartTimerRef.current) {
        window.clearTimeout(cursorClickStartTimerRef.current);
      }
      if (cursorAnimationFrameRef.current) {
        window.cancelAnimationFrame(cursorAnimationFrameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!cursorConfig.enabled || !cursorState.visible) return;

    const cursorElement = cursorElementRef.current;
    if (!cursorElement) return;

    const animate = () => {
      const current = cursorPositionRef.current;
      const nextX = current.x + (current.targetX - current.x) * 0.075;
      const nextY = current.y + (current.targetY - current.y) * 0.075;

      current.x = Math.abs(current.targetX - nextX) < 0.08 ? current.targetX : nextX;
      current.y = Math.abs(current.targetY - nextY) < 0.08 ? current.targetY : nextY;

      cursorElement.style.setProperty("--cursor-x", `${current.x}px`);
      cursorElement.style.setProperty("--cursor-y", `${current.y}px`);

      cursorAnimationFrameRef.current = window.requestAnimationFrame(animate);
    };

    cursorAnimationFrameRef.current = window.requestAnimationFrame(animate);

    return () => {
      if (cursorAnimationFrameRef.current) {
        window.cancelAnimationFrame(cursorAnimationFrameRef.current);
        cursorAnimationFrameRef.current = null;
      }
    };
  }, [cursorConfig.enabled, cursorState.visible]);

  useEffect(() => {
    if (!cursorConfig.enabled) {
      setCursorState((prev) => ({ ...prev, visible: false, clicking: false }));
      if (hoveredTargetRef.current) {
        delete hoveredTargetRef.current.dataset.demoHovered;
        hoveredTargetRef.current = null;
      }
      return;
    }

    const root = rootRef.current;
    const host = scaleHostRef.current;
    const step = resolvedTimeline[currentStepIndex] as DemoStep | undefined;
    const target = step?.target;

    if (!root || !host || !target) return;

    const targetElement = root.querySelector<HTMLElement>(
      `[data-demo="${target}"],[data-demo-id="${target}"]`,
    );

    if (!targetElement) return;

    if (hoveredTargetRef.current && hoveredTargetRef.current !== targetElement) {
      delete hoveredTargetRef.current.dataset.demoHovered;
      hoveredTargetRef.current = null;
    }

    if (step?.hover) {
      targetElement.dataset.demoHovered = "true";
      hoveredTargetRef.current = targetElement;
    } else if (hoveredTargetRef.current === targetElement) {
      delete targetElement.dataset.demoHovered;
      hoveredTargetRef.current = null;
    }

    const hostRect = host.getBoundingClientRect();
    const targetRect = targetElement.getBoundingClientRect();
    const requestedVariant = targetElement.dataset.demoCursor as
      | DemoCursorVariant
      | undefined;
    const interactiveSelector =
      "button,a,[role='button'],[data-slot='button'],[data-demo-interactive='true']";
    const isInteractive =
      targetElement.matches(interactiveSelector) ||
      !!targetElement.closest(interactiveSelector);
    const isTextTarget = Boolean(
      targetElement.matches(
        "input,textarea,[contenteditable='true'],[data-slot='input-group-control']",
      ) ||
        targetElement.closest(
          "input,textarea,[contenteditable='true'],[data-slot='input-group-control']",
        ),
    );
    const resolvedVariant: DemoCursorVariant =
      step?.cursor ??
      requestedVariant ??
      (isTextTarget ? "text" : isInteractive ? "pointer" : "arrow");
    const defaultOffset = getDefaultInteractiveOffset(
      targetRect,
      resolvedVariant,
      targetElement,
    );
    const humanizedOffset = getStableHumanizedOffset(
      target,
      resolvedVariant,
      currentStepIndex,
      targetRect,
    );
    const anchorPoint = getTargetAnchorPoint(
      targetRect,
      targetElement.dataset.demoAnchor,
      Number(targetElement.dataset.demoOffsetX ?? 0) +
        defaultOffset.x +
        humanizedOffset.x,
      Number(targetElement.dataset.demoOffsetY ?? 0) +
        defaultOffset.y +
        humanizedOffset.y,
    );
    const nextX = anchorPoint.x - hostRect.left;
    const nextY = anchorPoint.y - hostRect.top;
    const shouldAnimateCursorPress =
      cursorConfig.clickPulse &&
      (step?.type === "click" ||
        ((step?.type === "focus" || step?.type === "type") &&
          resolvedVariant === "text"));
    const cursorPosition = cursorPositionRef.current;
    const isFirstCursorPlacement = !cursorState.visible;

    cursorPosition.targetX = nextX;
    cursorPosition.targetY = nextY;

    if (isFirstCursorPlacement) {
      cursorPosition.x = nextX;
      cursorPosition.y = nextY;
      cursorElementRef.current?.style.setProperty("--cursor-x", `${nextX}px`);
      cursorElementRef.current?.style.setProperty("--cursor-y", `${nextY}px`);
    }

    setCursorState((prev) => ({
      ...prev,
      visible: true,
      variant: resolvedVariant,
      clicking: shouldAnimateCursorPress ? prev.clicking : false,
    }));

    if (shouldAnimateCursorPress) {
      if (cursorClickStartTimerRef.current) {
        window.clearTimeout(cursorClickStartTimerRef.current);
        cursorClickStartTimerRef.current = null;
      }
      if (cursorClickTimerRef.current) {
        window.clearTimeout(cursorClickTimerRef.current);
        cursorClickTimerRef.current = null;
      }

      setCursorState((prev) => ({ ...prev, clicking: false }));
      cursorClickStartTimerRef.current = window.setTimeout(() => {
        setCursorState((prev) => ({ ...prev, clicking: true }));
        cursorClickStartTimerRef.current = null;

        cursorClickTimerRef.current = window.setTimeout(() => {
          setCursorState((prev) => ({ ...prev, clicking: false }));
          cursorClickTimerRef.current = null;
        }, CURSOR_CLICK_PRESS_DURATION_MS);
      }, CURSOR_CLICK_SETTLE_DELAY_MS);
    }
  }, [
    cursorConfig.clickPulse,
    cursorConfig.enabled,
    cursorState.visible,
    currentStepIndex,
    resolvedTimeline,
    scale,
  ]);

  useEffect(() => {
    return () => {
      if (hoveredTargetRef.current) {
        delete hoveredTargetRef.current.dataset.demoHovered;
        hoveredTargetRef.current = null;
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

  const renderSimulatedCursor = () => {
    const cursorVisualScale = Math.max(scale ?? 1, 0.01);

    switch (cursorState.variant) {
      case "text":
        return (
          <Image
            src={`${cursorAssetBase}/xterm.svg`}
            alt=""
            width={44}
            height={44}
            unoptimized
            className={cn(
              "select-none transition-transform duration-300",
              cursorState.clicking
                ? "translate-y-[0.5px] scale-[0.92]"
                : "translate-y-0 scale-100",
            )}
            style={{
              width: `${22 * cursorVisualScale}px`,
              height: `${22 * cursorVisualScale}px`,
            }}
          />
        );
      case "pointer":
        return (
          <Image
            src={`${cursorAssetBase}/hand2.svg`}
            alt=""
            width={48}
            height={48}
            unoptimized
            className={cn(
              "select-none transition-transform duration-300",
              cursorState.clicking
                ? "translate-y-[1px] scale-[0.84]"
                : "translate-y-0 scale-100",
            )}
            style={{
              width: `${24 * cursorVisualScale}px`,
              height: `${24 * cursorVisualScale}px`,
            }}
          />
        );
      case "grab":
        return (
          <Image
            src={`${cursorAssetBase}/hand1.svg`}
            alt=""
            width={48}
            height={48}
            unoptimized
            className="select-none"
            style={{
              width: `${24 * cursorVisualScale}px`,
              height: `${24 * cursorVisualScale}px`,
            }}
          />
        );
      case "move":
        return (
          <Image
            src={`${cursorAssetBase}/move.svg`}
            alt=""
            width={44}
            height={44}
            unoptimized
            className="select-none"
            style={{
              width: `${22 * cursorVisualScale}px`,
              height: `${22 * cursorVisualScale}px`,
            }}
          />
        );
      case "crosshair":
        return (
          <Image
            src={`${cursorAssetBase}/crosshair.svg`}
            alt=""
            width={44}
            height={44}
            unoptimized
            className="select-none"
            style={{
              width: `${22 * cursorVisualScale}px`,
              height: `${22 * cursorVisualScale}px`,
            }}
          />
        );
      case "wait":
        return (
          <Image
            src={`${cursorAssetBase}/wait-01.svg`}
            alt=""
            width={44}
            height={44}
            unoptimized
            className="select-none animate-spin"
            style={{
              width: `${22 * cursorVisualScale}px`,
              height: `${22 * cursorVisualScale}px`,
            }}
          />
        );
      case "arrow":
      default:
        return (
          <Image
            src={`${cursorAssetBase}/left_ptr.svg`}
            alt=""
            width={44}
            height={44}
            unoptimized
            className={cn(
              "select-none transition-transform duration-300",
              cursorState.clicking
                ? "translate-y-[0.75px] scale-[0.88]"
                : "translate-y-0 scale-100",
            )}
            style={{
              width: `${22 * cursorVisualScale}px`,
              height: `${22 * cursorVisualScale}px`,
            }}
          />
        );
    }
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

                  if (!event.isTrusted) {
                    return;
                  }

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
                <div
                  key={runnerVersion}
                  className="pointer-events-none h-full"
                >
                  {children}
                </div>
              </div>
            </div>
          </div>
        </div>
        {cursorConfig.enabled && cursorState.visible ? (
          <div
            className="pointer-events-none absolute inset-0 z-40"
            aria-hidden="true"
          >
            <div
              ref={cursorElementRef}
              className="absolute transition-[opacity,transform] duration-200 ease-out"
              style={{
                opacity: cursorState.visible ? 1 : 0,
                transform:
                  "translate3d(var(--cursor-x, 0px), var(--cursor-y, 0px), 0)",
                willChange: "transform, opacity",
              }}
            >
              <div
                style={{
                  transform:
                    cursorState.variant === "pointer"
                      ? "translate(-11px, -7px)"
                    : cursorState.variant === "text"
                        ? "translate(-1px, -5px)"
                        : "translate(-3px, -3px)",
                }}
              >
                {renderSimulatedCursor()}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
