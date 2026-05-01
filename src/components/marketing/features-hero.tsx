"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { useAnimate, useInView } from "framer-motion";
import {
  IconCashRegister,
  IconChartBar,
  IconClock,
  IconFileInvoice,
  IconPackage,
  IconReceipt2,
  IconSettings,
  IconUserCircle,
  IconUsersGroup,
  IconWorld,
} from "@tabler/icons-react";
import type { ComponentType } from "react";

type HeroIcon = {
  circle: { x: number; y: number };
  grid: { x: number; y: number };
  icon: ComponentType<{ className?: string }>;
  delay: number;
};

type FeaturesHeroProps = {
  buttonLabel: string;
  description: string;
  lang: string;
  title: string;
};

const ICON_BOX_SIZE = 72;
const HERO_CANVAS_WIDTH = 320;
const HERO_CANVAS_HEIGHT = 320;
const GRID_GAP = 18;
const GRID_ROW_COUNTS = [1, 2, 3, 4] as const;
const CIRCLE_RADIUS = 126;
const CENTER_X = HERO_CANVAS_WIDTH / 2;
const CENTER_Y = HERO_CANVAS_HEIGHT / 2;

const iconComponents = [
  IconReceipt2,
  IconPackage,
  IconCashRegister,
  IconClock,
  IconFileInvoice,
  IconUsersGroup,
  IconUserCircle,
  IconSettings,
  IconChartBar,
  IconWorld,
] as const;

const gridPositions = (() => {
  const positions: { x: number; y: number }[] = [];
  const totalHeight =
    GRID_ROW_COUNTS.length * ICON_BOX_SIZE +
    (GRID_ROW_COUNTS.length - 1) * GRID_GAP;
  const startY = (HERO_CANVAS_HEIGHT - totalHeight) / 2;

  GRID_ROW_COUNTS.forEach((count, rowIndex) => {
    const rowWidth = count * ICON_BOX_SIZE + (count - 1) * GRID_GAP;
    const rowStartX = HERO_CANVAS_WIDTH - rowWidth;

    for (let colIndex = 0; colIndex < count; colIndex += 1) {
      positions.push({
        x: rowStartX + colIndex * (ICON_BOX_SIZE + GRID_GAP),
        y: startY + rowIndex * (ICON_BOX_SIZE + GRID_GAP),
      });
    }
  });

  return positions;
})();

const heroIcons: HeroIcon[] = iconComponents.map((icon, index) => {
  const angle = -Math.PI / 2 + index * ((Math.PI * 2) / iconComponents.length);
  const grid = gridPositions[index];

  return {
    icon,
    delay: index * 0.015,
    grid,
    circle: {
      x: CENTER_X + Math.cos(angle) * CIRCLE_RADIUS - ICON_BOX_SIZE / 2,
      y: CENTER_Y + Math.sin(angle) * CIRCLE_RADIUS - ICON_BOX_SIZE / 2,
    },
  };
});

export default function FeaturesHero({
  buttonLabel,
  description,
  lang,
  title,
}: FeaturesHeroProps) {
  const [scope, animate] = useAnimate();
  const isInView = useInView(scope, { amount: 0.35 });
  const animationControlsRef = useRef<
    Array<{ play?: () => void; pause?: () => void; stop?: () => void }>
  >([]);

  useEffect(() => {
    if (!scope.current) return;

    const controls: Array<{
      play?: () => void;
      pause?: () => void;
      stop?: () => void;
    }> = [];

    controls.push(
      animate(
        scope.current,
        {
          rotate: [0, 0, 0, 360, 360, 0, 0],
        },
        {
          duration: 13,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          times: [0, 0.18, 0.28, 0.52, 0.58, 0.68, 1],
        },
      ),
    );

    heroIcons.forEach((item, index) => {
      controls.push(
        animate(
          `[data-hero-icon="${index}"]`,
          {
            opacity: [1, 1, 1, 1, 1, 1, 1],
            x: [
              0,
              0,
              item.circle.x - item.grid.x,
              item.circle.x - item.grid.x,
              item.circle.x - item.grid.x,
              0,
              0,
            ],
            y: [
              0,
              0,
              item.circle.y - item.grid.y,
              item.circle.y - item.grid.y,
              item.circle.y - item.grid.y,
              0,
              0,
            ],
            scale: [0.94, 1, 0.8, 0.8, 0.8, 1, 1],
          },
          {
            duration: 13,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
            delay: item.delay,
            times: [0, 0.18, 0.28, 0.52, 0.6, 0.68, 1],
          },
        ),
      );
    });

    animationControlsRef.current = controls;

    if (!isInView) {
      controls.forEach((control) => control.pause?.());
    }

    return () => {
      animationControlsRef.current.forEach((control) => control.stop?.());
      animationControlsRef.current = [];
    };
  }, [animate, isInView, scope]);

  useEffect(() => {
    animationControlsRef.current.forEach((control) => {
      if (isInView) {
        control.play?.();
      } else {
        control.pause?.();
      }
    });
  }, [isInView]);

  return (
    <section className="overflow-hidden bg-background">
      <div className="container mx-auto max-w-7xl px-4 py-16 md:py-20 lg:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(360px,0.85fr)] lg:gap-14">
          <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
            <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              {title}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
              {description}
            </p>
            <div className="mt-8 flex justify-center lg:justify-start">
              <Button asChild size="lg">
                <Link href={`/${lang}/signup`}>{buttonLabel}</Link>
              </Button>
            </div>
          </div>

          <div className="mx-auto hidden w-full max-w-[20rem] items-center justify-center sm:max-w-md lg:flex">
            <div
              ref={scope}
              className="relative"
              style={{
                width: HERO_CANVAS_WIDTH,
                height: HERO_CANVAS_HEIGHT,
                maxWidth: "100%",
              }}
            >
              {heroIcons.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={index}
                    data-hero-icon={index}
                    className="absolute"
                    style={{
                      left: item.grid.x,
                      top: item.grid.y,
                      width: ICON_BOX_SIZE,
                      height: ICON_BOX_SIZE,
                      opacity: 1,
                      transform: "scale(1)",
                    }}
                  >
                    <div className="flex size-full items-center justify-center rounded-2xl border bg-card p-3 text-primary outline outline-border/60 outline-offset-1">
                      <Icon className="size-8 text-muted-foreground" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
