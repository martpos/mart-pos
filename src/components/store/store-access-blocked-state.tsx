"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { IconLockAccess } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";

type AccessAction = {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "default" | "outline" | "secondary";
};

interface StoreAccessBlockedStateProps {
  title: string;
  description: string;
  details?: string[];
  actions?: AccessAction[];
  icon?: ReactNode;
  className?: string;
}

export function StoreAccessBlockedState({
  title,
  description,
  details = [],
  actions = [],
  icon,
  className,
}: StoreAccessBlockedStateProps) {
  return (
    <div className={cn("p-4 h-full", className)}>
      <Empty className="min-h-[calc(100vh-16rem)] border bg-muted/20">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            {icon ?? <IconLockAccess className="size-5" />}
          </EmptyMedia>
          <EmptyTitle>{title}</EmptyTitle>
          <EmptyDescription>{description}</EmptyDescription>
        </EmptyHeader>
        {details.length ? (
          <EmptyContent className="max-w-md">
            <div className="w-full rounded-lg border bg-background/80 p-4 text-left text-sm text-muted-foreground">
              {details.map((detail) => (
                <div key={detail}>{detail}</div>
              ))}
            </div>
          </EmptyContent>
        ) : null}
        {actions.length ? (
          <EmptyContent className="sm:max-w-none sm:flex-row sm:justify-center">
            {actions.map((action) =>
              action.href ? (
                <Button
                  key={action.label}
                  asChild
                  variant={action.variant ?? "default"}
                >
                  <Link href={action.href}>{action.label}</Link>
                </Button>
              ) : (
                <Button
                  key={action.label}
                  variant={action.variant ?? "default"}
                  onClick={action.onClick}
                >
                  {action.label}
                </Button>
              ),
            )}
          </EmptyContent>
        ) : null}
      </Empty>
    </div>
  );
}
