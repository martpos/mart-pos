"use client";

import { motion } from "motion/react";

export function FloatingPaths({ position }: { position: number }) {
  const safePosition = Number.isFinite(position) ? position : 1;
  const paths = Array.from({ length: 36 }, (_, i) => ({
    id: i,
    d: `M-${380 - i * 5 * safePosition} -${189 + i * 6}C-${
      380 - i * 5 * safePosition
    } -${189 + i * 6} -${312 - i * 5 * safePosition} ${216 - i * 6} ${
      152 - i * 5 * safePosition
    } ${343 - i * 6}C${616 - i * 5 * safePosition} ${470 - i * 6} ${
      684 - i * 5 * safePosition
    } ${875 - i * 6} ${684 - i * 5 * safePosition} ${875 - i * 6}`,
    width: 0.5 + i * 0.03,
  })).filter((path) => typeof path.d === "string" && path.d.length > 0);

  return (
    <div className="pointer-events-none absolute inset-0">
      <svg
        className="h-full w-full text-primary/70"
        fill="none"
        viewBox="0 0 696 316"
      >
        <title>Background Paths</title>
        {paths.map((path) => (
          <motion.path
            key={path.id}
            d={path.d}
            stroke="currentColor"
            strokeOpacity={0.08 + path.id * 0.015}
            strokeWidth={path.width}
            initial={{ pathLength: 0.3, opacity: 0.45 }}
            animate={{
              pathLength: 1,
              opacity: [0.2, 0.55, 0.2],
              pathOffset: [0, 1, 0],
            }}
            transition={{
              duration: 20 + path.id * 0.35,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
          />
        ))}
      </svg>
    </div>
  );
}
