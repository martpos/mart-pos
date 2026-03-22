export type DemoStatus = "idle" | "playing" | "paused" | "completed";

export type DemoStepType = "click" | "focus" | "highlight" | "type" | "wait";
export type DemoCursorVariant =
  | "arrow"
  | "pointer"
  | "text"
  | "grab"
  | "move"
  | "crosshair"
  | "wait";

export type DemoStep = {
  type: DemoStepType;
  target?: string;
  value?: string;
  delay?: number;
  label?: string;
  cursor?: DemoCursorVariant;
  hover?: boolean;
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
