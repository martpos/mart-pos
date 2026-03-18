export type DemoStatus = "idle" | "playing" | "paused" | "completed";

export type DemoStepType = "click" | "focus" | "highlight" | "type" | "wait";

export type DemoStep = {
  type: DemoStepType;
  target?: string;
  value?: string;
  delay?: number;
  label?: string;
};

export type DemoTimeline = DemoStep[];

export type DemoHighlightState = {
  target: string;
  rect: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
} | null;
