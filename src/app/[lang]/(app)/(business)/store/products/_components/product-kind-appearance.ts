export const PRODUCT_KIND_APPEARANCE = {
  unit: {
    iconColorClass: "text-blue-600 dark:text-blue-400",
    iconBgClass: "bg-blue-600/10 dark:bg-blue-500/15",
    badgeClass:
      "bg-blue-600/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  },
  pack: {
    iconColorClass: "text-emerald-600 dark:text-emerald-400",
    iconBgClass: "bg-emerald-600/10 dark:bg-emerald-500/15",
    badgeClass:
      "bg-emerald-600/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  bulk: {
    iconColorClass: "text-amber-600 dark:text-amber-400",
    iconBgClass: "bg-amber-600/10 dark:bg-amber-500/15",
    badgeClass:
      "bg-amber-600/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  },
  variants: {
    iconColorClass: "text-violet-600 dark:text-violet-400",
    iconBgClass: "bg-violet-600/10 dark:bg-violet-500/15",
    badgeClass:
      "bg-violet-600/10 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  },
} as const;
