"use client";

import { useCallback, useRef } from "react";
import type {
  FieldErrors,
  FieldPath,
  FieldValues,
  UseFormReturn,
} from "react-hook-form";

const FOCUSABLE_SELECTOR =
  'input, textarea, select, button, [tabindex]:not([tabindex="-1"])';

function isFieldErrorLike(value: unknown) {
  if (!value || typeof value !== "object") return false;

  return "message" in value || "type" in value || "ref" in value;
}

function getFirstErrorPath(value: unknown, path: string[] = []): string | null {
  if (!value || typeof value !== "object") return null;

  if (isFieldErrorLike(value)) {
    return path.join(".");
  }

  if (Array.isArray(value)) {
    for (const [index, entry] of value.entries()) {
      const nestedPath = getFirstErrorPath(entry, [...path, String(index)]);
      if (nestedPath) return nestedPath;
    }

    return null;
  }

  for (const [key, entry] of Object.entries(value)) {
    if (key === "root") continue;

    const nestedPath = getFirstErrorPath(entry, [...path, key]);
    if (nestedPath) return nestedPath;
  }

  return null;
}

function buildCandidatePaths(path: string) {
  const segments = path.split(".").filter(Boolean);
  const candidates: string[] = [];

  for (let index = segments.length; index > 0; index -= 1) {
    candidates.push(segments.slice(0, index).join("."));
  }

  return [...new Set(candidates)];
}

function escapeAttributeValue(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
}

function resolveFocusableTarget(element: Element | null) {
  if (!element) return null;

  if (element instanceof HTMLElement && element.matches(FOCUSABLE_SELECTOR)) {
    return element;
  }

  if (!(element instanceof HTMLElement)) return null;

  const nestedTarget = element.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
  return nestedTarget instanceof HTMLElement ? nestedTarget : null;
}

export function useFocusFirstFormError<TFieldValues extends FieldValues>(
  form: Pick<UseFormReturn<TFieldValues>, "setFocus">,
) {
  const formRef = useRef<HTMLFormElement | null>(null);

  const focusField = useCallback(
    (path: FieldPath<TFieldValues> | string) => {
      if (!path) return;

      try {
        form.setFocus(path as FieldPath<TFieldValues>);
      } catch {
        // Ignore fields without registered focus refs and fall back to DOM lookup.
      }

      requestAnimationFrame(() => {
        const container = formRef.current;
        if (!container) return;

        let matchedElement: Element | null = null;

        for (const candidatePath of buildCandidatePaths(path)) {
          const escapedPath = escapeAttributeValue(candidatePath);

          matchedElement =
            container.querySelector(`[name="${escapedPath}"]`) ??
            container.querySelector(`[data-field-path="${escapedPath}"]`) ??
            container.querySelector(`[data-error-anchor="${escapedPath}"]`);

          if (matchedElement) break;
        }

        if (!matchedElement) return;

        if (matchedElement instanceof HTMLElement) {
          matchedElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
            inline: "nearest",
          });
        }

        const target = resolveFocusableTarget(matchedElement);

        if (!target) return;

        try {
          target.focus({ preventScroll: true });
        } catch {
          target.focus();
        }
      });
    },
    [form],
  );

  const focusFirstError = useCallback(
    (errors: FieldErrors<TFieldValues>) => {
      const firstErrorPath = getFirstErrorPath(errors);
      if (!firstErrorPath) return;
      focusField(firstErrorPath);
    },
    [focusField],
  );

  return {
    formRef,
    focusField,
    focusFirstError,
  };
}
