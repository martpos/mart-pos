"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";
import { bgGradient } from "@/lib/ui/bg-gradient";
import { cn } from "@/lib/utils";
import {
  usePOSSession,
  type POSSessionEmployee,
} from "@/hooks/pos/use-pos-session";
import { useStore, type StoreData } from "@/hooks/pos/use-stores";
import { useActiveStoreEnvironment } from "@/hooks/pos/use-store-environment";
import { AnimatePresence, motion } from "framer-motion";
import { IconSelector, IconSmartHome } from "@tabler/icons-react";
import Image from "next/image";
import { useState } from "react";
import { useTranslation } from "react-i18next";

interface SidebarContextHeaderProps {
  config: any;
  activeStore?: StoreData | null;
  currentEmployee?: POSSessionEmployee | null;
  onClick?: () => void;
}

export function SidebarContextHeader({
  config,
  activeStore,
  onClick,
}: SidebarContextHeaderProps) {
  const { t } = useTranslation("app-sidebar");
  const { currentEmployee } = usePOSSession();
  const [isHovering, setIsHovering] = useState(false);
  const canSwitchEmployee = !!onClick;
  const {
    activeStore: storeActive,
    _hasHydrated,
    setActiveStoreLocal,
  } = useStore();
  const { environment, setEnvironment } = useActiveStoreEnvironment(
    activeStore?.id,
  );

  if (!config) return null;
  if (config.type === "switch" && !activeStore) {
    return (
      <div className="h-14 w-full px-4 flex items-center gap-3">
        <Skeleton className="size-8 rounded-md shrink-0" />
        <div className="flex-1 space-y-2 overflow-hidden">
          <Skeleton className="h-3 w-3/4 rounded" />
          <Skeleton className="h-2 w-1/2 rounded" />
        </div>
        <Skeleton className="size-4 shrink-0 rounded" />
      </div>
    );
  }

  if (config.type === "basic") {
    return (
      <div className="h-14 flex flex-col justify-center leading-tight px-1 text-center">
        <span className="text-sm font-medium truncate">{config.title}</span>
        {config.subtitle && (
          <span className="text-xs text-muted-foreground truncate">
            {config.subtitle}
          </span>
        )}
      </div>
    );
  }

  if (config.type === "switch") {
    return (
      <div className="space-y-2">
        <motion.button
          type="button"
          onClick={onClick}
          onHoverStart={() => setIsHovering(true)}
          onHoverEnd={() => setIsHovering(false)}
          whileHover={
            canSwitchEmployee
              ? { backgroundColor: "hsl(var(--sidebar-accent) / 0.4)" }
              : undefined
          }
          whileTap={
            canSwitchEmployee
              ? { backgroundColor: "hsl(var(--sidebar-accent) / 0.55)" }
              : undefined
          }
          transition={{ duration: 0.16, ease: "easeOut" }}
          className={cn(
            "w-full px-2 h-14 flex justify-center items-center gap-3 rounded-md",
            onClick && "cursor-pointer",
          )}
        >
          <motion.div
            transition={{ duration: 0.16, ease: "easeOut" }}
            className={cn(
              "flex size-8 items-center justify-center rounded-md shrink-0 text-sidebar-primary-foreground overflow-hidden",
              !activeStore?.logo_url &&
                (bgGradient[activeStore?.name?.[0]?.toLowerCase() ?? ""] ??
                  bgGradient.default),
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              {activeStore?.logo_url ? (
                <motion.span
                  key="store-logo"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12, ease: "easeOut" }}
                  className="size-full"
                >
                  <div
                    className={cn(
                      "text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-md shrink-0 overflow-hidden",
                      !storeActive?.logo_url &&
                        (bgGradient[
                          storeActive?.name?.[0].toLowerCase() || "q"
                        ] ??
                          bgGradient.default),
                    )}
                  >
                    {storeActive?.logo_url ? (
                      <Image
                        src={storeActive.logo_url}
                        alt="Logo"
                        width={32}
                        height={32}
                        unoptimized={shouldBypassNextImageOptimization(
                          storeActive.logo_url,
                        )}
                        className="size-full object-cover"
                      />
                    ) : (
                      <IconSmartHome className="size-3! fill-white text-white" />
                    )}
                  </div>
                </motion.span>
              ) : (
                <motion.span
                  key="home-icon"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12, ease: "easeOut" }}
                  className="flex size-full items-center justify-center"
                >
                  <IconSmartHome className="size-3! fill-white text-white" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>

          <div className="flex-1 w-full leading-tight text-left">
            <motion.div className="text-sm font-medium truncate">
              {currentEmployee?.full_name || t("context.employee")}
            </motion.div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={
                  canSwitchEmployee && isHovering
                    ? "switch-employee"
                    : "store-role"
                }
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12, ease: "easeOut" }}
                className={cn(
                  "text-xs truncate",
                  canSwitchEmployee && isHovering
                    ? "text-foreground"
                    : "text-muted-foreground",
                )}
              >
                {canSwitchEmployee && isHovering
                  ? t("context.switchEmployee")
                  : `${activeStore?.name || t("context.selectBusiness")} (${currentEmployee?.role})`}
              </motion.div>
            </AnimatePresence>
          </div>

          {canSwitchEmployee && (
            <motion.div
              initial={{ opacity: 0.6 }}
              animate={{ opacity: isHovering ? 1 : 0.6 }}
              transition={{ duration: 0.14, ease: "easeOut" }}
              className="shrink-0 text-muted-foreground"
            >
              <IconSelector className="size-4" />
            </motion.div>
          )}
        </motion.button>

        {activeStore?.id ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full justify-between border-dashed text-xs"
            onClick={() =>
              setEnvironment(
                environment === "production" ? "sandbox" : "production",
              )
            }
          >
            <span>
              {t("environment.label")}:{" "}
              {environment === "production"
                ? t("environment.production")
                : t("environment.sandbox")}
            </span>
            <span className="text-muted-foreground">
              {t("environment.switch")}
            </span>
          </Button>
        ) : null}
      </div>
    );
  }

  return null;
}
