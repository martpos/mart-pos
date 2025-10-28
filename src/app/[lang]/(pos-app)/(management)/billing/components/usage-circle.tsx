"use client";
import { motion } from "framer-motion";

export function UsageCircle({
  used,
  limit,
}: {
  used: number;
  limit: number | null;
}) {
  const percentage = Math.min((used / (limit || Infinity)) * 100, 100);
  const radius = 8;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative w-8 h-8 flex items-center justify-center">
      <svg className="rotate-[-90deg]" width="28" height="28">
        {/* círculo base gris */}
        <circle
          cx="14"
          cy="14"
          r={radius}
          className="stroke-muted-foreground/20"
          strokeWidth="3"
          fill="none"
        />

        {/* círculo azul animado */}
        <motion.circle
          cx="14"
          cy="14"
          r={radius}
          className="stroke-blue-500"
          strokeWidth="3"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </svg>
    </div>
  );
}
