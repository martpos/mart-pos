import { dispatchInputEvents, readElementValue, setElementValue } from "@/demo/engine/dom";
import type { DemoHighlightState, DemoStep } from "@/demo/types";

type DemoActionContext = {
  root: HTMLElement;
  getTarget: (target: string) => HTMLElement | null;
  onHighlightChange: (highlight: DemoHighlightState) => void;
  wait: (ms: number) => Promise<boolean>;
  instant?: boolean;
};

export async function runDemoStep(step: DemoStep, context: DemoActionContext) {
  switch (step.type) {
    case "wait":
      return context.wait(step.delay ?? 0);
    case "click":
      return clickTarget(step, context);
    case "focus":
      return focusTarget(step, context);
    case "highlight":
      return highlightTarget(step, context);
    case "type":
      return typeIntoTarget(step, context);
    default:
      return true;
  }
}

function clickTarget(step: DemoStep, context: DemoActionContext) {
  if (!step.target) return true;

  const element = context.getTarget(step.target);
  element?.click();

  return true;
}

function focusTarget(step: DemoStep, context: DemoActionContext) {
  if (!step.target) return true;

  return true;
}

async function highlightTarget(step: DemoStep, context: DemoActionContext) {
  void step;
  void context;
  return true;
}

async function typeIntoTarget(step: DemoStep, context: DemoActionContext) {
  if (!step.target) return true;

  const element = context.getTarget(step.target);
  if (!element) return true;

  setElementValue(element, "");
  dispatchInputEvents(element);

  const value = step.value ?? "";
  if (context.instant) {
    setElementValue(element, value);
    dispatchInputEvents(element);
    return true;
  }

  const baseDelay = step.delay ?? 80;

  for (let index = 0; index < value.length; index += 1) {
    const nextValue = `${readElementValue(element)}${value[index]}`;
    setElementValue(element, nextValue);
    dispatchInputEvents(element);

    const completed = await context.wait(baseDelay);
    if (!completed) return false;
  }

  return true;
}
