// components/Typography.tsx
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Typography system (App UI / POS-friendly)
 * - Compact defaults (text-sm, tighter leading) for dense UIs like POS
 * - Role-based components: PageTitle, SectionTitle, CardTitle, Text
 * - Semantic by default; opt into asChild when you need to render a different tag/component
 */

/* ----------------------------- PageTitle ----------------------------- */

type HeadingProps = React.HTMLAttributes<HTMLHeadingElement> & {
  asChild?: boolean;
};

const pageTitleStyles = cn(
  // POS UI: keep titles readable but not "landing huge"
  "text-xl font-semibold tracking-tight leading-tight first-letter:capitalize",
);

export function PageTitle({ asChild, className, ...props }: HeadingProps) {
  const Comp = asChild ? Slot : ("h1" as const);
  return <Comp className={cn(pageTitleStyles, className)} {...props} />;
}

/* ---------------------------- SectionTitle --------------------------- */

const sectionTitleStyles = cn(
  "text-base font-semibold tracking-tight leading-6",
  // Optional separation when used above blocks
  "[&+*]:mt-2",
);

export function SectionTitle({ asChild, className, ...props }: HeadingProps) {
  const Comp = asChild ? Slot : ("h2" as const);
  return <Comp className={cn(sectionTitleStyles, className)} {...props} />;
}

/* ----------------------------- CardTitle ----------------------------- */

const cardTitleStyles = cn(
  "text-sm font-semibold leading-5",
  // Helps in dense cards/tables
  "text-foreground",
);

export function CardTitle({ asChild, className, ...props }: HeadingProps) {
  const Comp = asChild ? Slot : ("h3" as const);
  return <Comp className={cn(cardTitleStyles, className)} {...props} />;
}

/* -------------------------------- Text -------------------------------- */

const textVariants = cva("text-sm leading-5", {
  variants: {
    variant: {
      default: "text-foreground",
      muted: "text-muted-foreground",
      caption: "text-xs leading-4 text-muted-foreground",
      destructive: "text-destructive",
    },
    weight: {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
    },
  },
  defaultVariants: {
    variant: "default",
    weight: "normal",
  },
});

export type TextProps = React.HTMLAttributes<HTMLElement> &
  VariantProps<typeof textVariants> & {
    asChild?: boolean;
  };

/**
 * Text
 * - Defaults to <p> for body copy in the app
 * - Use asChild to render spans, divs, etc.
 * - Variants: default | muted | caption | destructive
 */
export function Text({
  asChild,
  className,
  variant,
  weight,
  ...props
}: TextProps) {
  const Comp = asChild ? Slot : ("p" as const);
  return (
    <Comp
      className={cn(textVariants({ variant, weight }), className)}
      {...props}
    />
  );
}
