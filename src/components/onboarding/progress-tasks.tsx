"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Label } from "../ui/label";
import { useCheckoutStore } from "@/hooks/use-checkout-store";
import { useCurrentLocale } from "next-i18n-router/client";
import i18nConfig from "@/i18n-config";
import { useRouter } from "next/navigation";
import { IconArrowRight, IconCheck } from "@tabler/icons-react";
import { motion } from "framer-motion";

interface ProgressTasksProps {
  productsCompleted: number;
  productsTotal: number;
  salesCompleted: number;
  salesTotal: number;
  closedCashRegisterCompleted: number;
  closedCashRegisterTotal: number;
}

export function ProgressTasks({
  productsCompleted,
  productsTotal,
  salesCompleted,
  salesTotal,
  closedCashRegisterCompleted,
  closedCashRegisterTotal,
}: ProgressTasksProps) {
  const router = useRouter();
  const storeId = useCheckoutStore((s) => s.storeId);
  const registerId = useCheckoutStore((s) => s.cashRegisterId);
  const lang = useCurrentLocale(i18nConfig);

  const checkoutUrl = storeId
    ? registerId
      ? `/${lang}/checkout/${storeId}/${registerId}`
      : `/${lang}/checkout/${storeId}`
    : `/${lang}/checkout`;

  const productsUrl = storeId
    ? `/${lang}/stores/${storeId}/products?create=true`
    : `/${lang}/stores`;

  const AnimatedProgressBar = ({
    completed,
    total,
  }: {
    completed: number;
    total: number;
  }) => {
    const percent = Math.min((completed / total) * 100, 100);
    const isComplete = completed >= total;

    return (
      <div className="w-full bg-gray-200 rounded-full h-1 overflow-hidden">
        <div
          className={cn(
            "h-1 rounded-full transition-all duration-1000 ease-in-out",
            isComplete ? "bg-green-500" : "bg-blue-500",
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    );
  };

  const TaskItem = ({
    label,
    completed,
    total,
    url,
    highlight = false,
  }: {
    label: string;
    completed: number;
    total: number;
    url: string;
    highlight?: boolean;
  }) => {
    const isComplete = completed >= total;

    return (
      <div
        className={cn(
          "cursor-pointer p-2 rounded transition flex flex-col gap-1",
          highlight
            ? "bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-950"
            : "hover:bg-neutral-100 dark:hover:bg-neutral-700",
        )}
        onClick={() => router.push(url)}
      >
        <div className="flex justify-between items-center">
          <div className="flex flex-col gap-2">
            <Label>{label}</Label>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">
              {completed}/{total}
            </Badge>
            {isComplete ? (
              <IconCheck className="w-5 h-5 text-green-500" />
            ) : (
              <IconArrowRight className="w-4 h-4 text-gray-600 dark:text-gray-300" />
            )}
          </div>
        </div>
        <AnimatedProgressBar completed={completed} total={total} />
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      <Card className="w-64 bg-background dark:bg-primary-foreground">
        <CardHeader>
          <CardTitle>Activa tu tienda</CardTitle>
          <CardDescription>Completa el checklist y vende hoy.</CardDescription>
        </CardHeader>

        <CardContent className="space-y-2">
          <TaskItem
            label="Agrega productos"
            completed={productsCompleted}
            total={productsTotal}
            url={productsUrl}
          />

          <TaskItem
            label="Realiza un cierre de caja"
            completed={closedCashRegisterCompleted}
            total={closedCashRegisterTotal}
            url={checkoutUrl}
          />
          <TaskItem
            label="Registra tu primera venta"
            completed={salesCompleted}
            total={salesTotal}
            url={checkoutUrl}
            highlight
          />

          <p className="pt-2 text-xs text-muted-foreground">
            Sigue estos pasos para empezar a usar tu tienda al máximo.
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
