"use client";
import { clearPosEmployeeSessionAction } from "@/actions/employees";
import { clearActiveStoreSessionAction } from "@/actions/store/clear-active-store-session";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronsUpDown,
  Computer,
  Hammer,
  Loader2,
  Pill,
  Scissors,
  Shirt,
  ShoppingBasket,
  Sparkles,
  Store,
  User,
  X,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Icons } from "@/components/icons";
import { PageTitle, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSetupOnboardingStore } from "@/hooks/use-setup-onboarding-store";
import { clearClientPOSData } from "@/lib/auth/clear-client-pos-data";
import { COUNTRY_CITIES } from "@/lib/geo/country-cities";
import { POS_COUNTRY_CONFIG } from "@/lib/geo/country-config";
import { cn } from "@/lib/utils";
import { useCreateBusiness } from "@/hooks/pos/use-create-business";
import { createClient } from "@/lib/supabase/client";
import { useTranslation } from "react-i18next";

interface SetupOnboardingProps {
  defaultCountry: string;
  detectedCity?: string;
}

const STORE_TYPES = [
  {
    value: "grocery",
    labelKey: "storeTypes.grocery.label",
    descriptionKey: "storeTypes.grocery.description",
    icon: ShoppingBasket,
    accent: "bg-muted/60 dark:bg-muted/30",
    activeAccent: "bg-emerald-200/80 dark:bg-emerald-900/70",
    iconColor: "text-muted-foreground/50",
    iconActiveColor: "text-emerald-800 dark:text-emerald-200",
  },
  {
    value: "small_supermarket",
    labelKey: "storeTypes.small_supermarket.label",
    descriptionKey: "storeTypes.small_supermarket.description",
    icon: Store,
    accent: "bg-muted/60 dark:bg-muted/30",
    activeAccent: "bg-sky-200/80 dark:bg-sky-900/70",
    iconColor: "text-muted-foreground/50",
    iconActiveColor: "text-sky-800 dark:text-sky-200",
  },
  {
    value: "stationery",
    labelKey: "storeTypes.stationery.label",
    descriptionKey: "storeTypes.stationery.description",
    icon: Scissors,
    accent: "bg-muted/60 dark:bg-muted/30",
    activeAccent: "bg-violet-200/80 dark:bg-violet-900/70",
    iconColor: "text-muted-foreground/50",
    iconActiveColor: "text-violet-800 dark:text-violet-200",
  },
  {
    value: "hardware",
    labelKey: "storeTypes.hardware.label",
    descriptionKey: "storeTypes.hardware.description",
    icon: Hammer,
    accent: "bg-muted/60 dark:bg-muted/30",
    activeAccent: "bg-amber-200/80 dark:bg-amber-900/70",
    iconColor: "text-muted-foreground/50",
    iconActiveColor: "text-amber-800 dark:text-amber-200",
  },
  {
    value: "pharmacy",
    labelKey: "storeTypes.pharmacy.label",
    descriptionKey: "storeTypes.pharmacy.description",
    icon: Pill,
    accent: "bg-muted/60 dark:bg-muted/30",
    activeAccent: "bg-rose-200/80 dark:bg-rose-900/70",
    iconColor: "text-muted-foreground/50",
    iconActiveColor: "text-rose-800 dark:text-rose-200",
  },
  {
    value: "clothing",
    labelKey: "storeTypes.clothing.label",
    descriptionKey: "storeTypes.clothing.description",
    icon: Shirt,
    accent: "bg-muted/60 dark:bg-muted/30",
    activeAccent: "bg-cyan-200/80 dark:bg-cyan-900/70",
    iconColor: "text-muted-foreground/50",
    iconActiveColor: "text-cyan-800 dark:text-cyan-200",
  },
];

const EMPLOYEE_COUNTS = ["1-2", "3-5", "6-10", "11-20", "21-50", "+50"];

const STEP_META_KEYS = [
  {
    titleKey: "steps.meta.mainData.title",
    subtitleKey: "steps.meta.mainData.subtitle",
  },
  {
    titleKey: "steps.meta.businessProfile.title",
    subtitleKey: "steps.meta.businessProfile.subtitle",
  },
  {
    titleKey: "steps.meta.pos.title",
    subtitleKey: "steps.meta.pos.subtitle",
  },
];

const FINALIZE_STAGE_KEYS = [
  "finalizing.stages.creatingStore",
  "finalizing.stages.creatingRegister",
  "finalizing.stages.validatingInfo",
  "finalizing.stages.configuringPos",
];
const FINALIZE_DEMO_MODE = false;
const stepTransition = {
  duration: 0.32,
  ease: [0.25, 0.46, 0.45, 0.94] as const,
};

const footerTransition = {
  duration: 0.22,
  ease: [0.25, 0.46, 0.45, 0.94] as const,
};

const stageVariants = {
  initial: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 16 : -16,
  }),
  animate: {
    opacity: 1,
    x: 0,
    transition: stepTransition,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -14 : 14,
    transition: {
      duration: 0.2,
      ease: stepTransition.ease,
    },
  }),
};

const cascadeContentVariants = {
  initial: { opacity: 0, y: 8, filter: "blur(7px)" },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.26,
      ease: stepTransition.ease,
      delay: 0.02,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    filter: "blur(7px)",
    transition: {
      duration: 0.18,
      ease: stepTransition.ease,
    },
  },
};

const cascadeFooterVariants = {
  initial: { opacity: 0, y: 8, filter: "blur(7px)" },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: footerTransition.duration,
      ease: footerTransition.ease,
      delay: 0.12,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    filter: "blur(7px)",
    transition: {
      duration: 0.18,
      ease: footerTransition.ease,
    },
  },
};

const staggerContainer = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 6, scale: 0.99, filter: "blur(4px)" },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: stepTransition,
  },
};

function sleep(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function formatCustomCity(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export function SetupOnboarding({
  defaultCountry,
  detectedCity,
}: SetupOnboardingProps) {
  const { t } = useTranslation("app-setup");
  const router = useRouter();
  const params = useParams();
  const lang = Array.isArray(params?.lang)
    ? params.lang[0]
    : (params?.lang as string) || "es";

  const step = useSetupOnboardingStore((state) => state.step);
  const setStep = useSetupOnboardingStore((state) => state.setStep);
  const storeName = useSetupOnboardingStore((state) => state.storeName);
  const setStoreName = useSetupOnboardingStore((state) => state.setStoreName);
  const employeeName = useSetupOnboardingStore((state) => state.employeeName);
  const setEmployeeName = useSetupOnboardingStore(
    (state) => state.setEmployeeName,
  );
  const city = useSetupOnboardingStore((state) => state.city);
  const setCity = useSetupOnboardingStore((state) => state.setCity);
  const storeType = useSetupOnboardingStore((state) => state.storeType);
  const setStoreType = useSetupOnboardingStore((state) => state.setStoreType);
  const employeeCount = useSetupOnboardingStore((state) => state.employeeCount);
  const setEmployeeCount = useSetupOnboardingStore(
    (state) => state.setEmployeeCount,
  );
  const usesPosSystem = useSetupOnboardingStore((state) => state.usesPosSystem);
  const setUsesPosSystem = useSetupOnboardingStore(
    (state) => state.setUsesPosSystem,
  );
  const previousPosName = useSetupOnboardingStore(
    (state) => state.previousPosName,
  );
  const setPreviousPosName = useSetupOnboardingStore(
    (state) => state.setPreviousPosName,
  );
  const resetDraft = useSetupOnboardingStore((state) => state.reset);

  const createBusiness = useCreateBusiness();
  const [stepDirection, setStepDirection] = useState(1);
  const [cityComboboxOpen, setCityComboboxOpen] = useState(false);
  const [citySearch, setCitySearch] = useState("");
  const [hasAutoDetectedCity, setHasAutoDetectedCity] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [finalizeStageIndex, setFinalizeStageIndex] = useState(0);

  const country =
    defaultCountry && POS_COUNTRY_CONFIG[defaultCountry]
      ? defaultCountry
      : "US";
  const countryConfig = POS_COUNTRY_CONFIG[country] || POS_COUNTRY_CONFIG.US;
  const cities = COUNTRY_CITIES[country] || [];
  const normalizedCitySearch = citySearch.trim().toLowerCase();
  const citySuggestions = (
    normalizedCitySearch
      ? cities.filter((value) =>
          value.toLowerCase().includes(normalizedCitySearch),
        )
      : cities
  ).slice(0, 10);
  const citySearchTrimmed = citySearch.trim();
  const customCityLabel = formatCustomCity(citySearchTrimmed);
  const citySearchAlreadyExists = cities.some(
    (value) => value.toLowerCase() === citySearchTrimmed.toLowerCase(),
  );
  const selectedStoreType = STORE_TYPES.find(
    (type) => type.value === storeType,
  );
  const selectedStoreTypeLabel = selectedStoreType
    ? t(selectedStoreType.labelKey)
    : storeType;
  const SelectedStoreTypeIcon = selectedStoreType?.icon || Store;
  const stepMeta = STEP_META_KEYS.map((item) => ({
    title: t(item.titleKey),
    subtitle: t(item.subtitleKey),
  }));
  const finalizeStages = FINALIZE_STAGE_KEYS.map((key) => t(key));

  useEffect(() => {
    const normalizedDetectedCity = formatCustomCity(detectedCity || "");
    if (!city.trim() && normalizedDetectedCity) {
      setCity(normalizedDetectedCity);
      setHasAutoDetectedCity(true);
    }
  }, [city, detectedCity, setCity]);

  const canContinueStep1 =
    storeName.trim().length >= 2 &&
    employeeName.trim().length >= 2 &&
    city.trim().length >= 2;
  const canContinueStep2 = storeType.trim().length > 0 && !!employeeCount;

  function goToStep(nextStep: number) {
    if (nextStep === step) return;
    setStepDirection(nextStep > step ? 1 : -1);
    setStep(nextStep);
  }

  async function submitBusiness() {
    if (!canContinueStep1 || !canContinueStep2) return;

    if (FINALIZE_DEMO_MODE) {
      await sleep(2500);
      return;
    }

    await createBusiness.mutateAsync({
      storeName: storeName.trim(),
      employeeName: employeeName.trim(),
      country,
      currencyCode: countryConfig.currency,
      city: city.trim(),
      storeType,
      employeeCount,
      usesPosSystem,
      previousPosName: usesPosSystem ? previousPosName.trim() || null : null,
      registerName: t("defaults.registerName"),
      lang,
    });
  }

  async function handleFinalize() {
    if (!canContinueStep1 || !canContinueStep2 || isFinalizing) return;

    setIsFinalizing(true);
    setFinalizeStageIndex(0);

    try {
      await Promise.allSettled([
        clearPosEmployeeSessionAction(),
        clearActiveStoreSessionAction(),
      ]);
      await clearClientPOSData();

      const submitPromise = submitBusiness();

      await sleep(900);
      setFinalizeStageIndex(1);
      await sleep(900);
      setFinalizeStageIndex(2);

      await submitPromise;

      setFinalizeStageIndex(3);
      await sleep(700);

      if (FINALIZE_DEMO_MODE) {
        toast.success(t("toasts.demoCompleted.title"), {
          description: t("toasts.demoCompleted.description"),
        });
        return;
      }

      toast.success(t("toasts.storeReady.title"), {
        description: t("toasts.storeReady.description"),
      });

      await clearClientPOSData();
      await Promise.allSettled([
        clearPosEmployeeSessionAction(),
        clearActiveStoreSessionAction(),
      ]);
      resetDraft();
      router.push(`/${lang}/store/products`);
    } catch (error: any) {
      setIsFinalizing(false);
      setFinalizeStageIndex(0);
      toast.error(t("toasts.setupError.title"), {
        description: error?.message || t("toasts.setupError.description"),
      });
    }
  }
  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-4 py-6 sm:px-6">
      <section className="relative mx-auto w-full max-w-2xl p-2 sm:p-4">
        <div className="mb-8 space-y-4">
          <div className="text-center">
            <div className="mb-4 flex justify-center">
              <Icons.logo className="h-10 w-auto" />
            </div>

            <PageTitle>
              {isFinalizing ? t("hero.finalizingTitle") : t("hero.title")}
            </PageTitle>

            <Text variant="muted" className="text-balance mt-2">
              {isFinalizing
                ? t("hero.finalizingDescription")
                : t("hero.description")}
            </Text>
          </div>

          {!isFinalizing ? (
            <div className="flex items-start justify-between gap-2">
              {stepMeta.map((item, index) => {
                const current = index + 1;
                const isActive = step === current;
                const isDone = step > current;

                return (
                  <div
                    key={item.title}
                    className={cn(
                      "relative flex flex-1 flex-col items-center text-center",
                    )}
                  >
                    {index > 0 ? (
                      <span className="absolute -left-1/2 top-3 h-px w-full overflow-hidden bg-border/80">
                        <motion.span
                          className="block h-full bg-primary origin-left"
                          initial={false}
                          animate={{ scaleX: isDone ? 1 : 0 }}
                          transition={stepTransition}
                        />
                      </span>
                    ) : null}

                    <motion.span
                      className={cn(
                        "relative z-10 flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-medium",
                        isDone
                          ? "border-primary bg-primary text-primary-foreground"
                          : isActive
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground",
                      )}
                      initial={false}
                      animate={{ scale: isActive ? 1.06 : 1 }}
                      transition={stepTransition}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {isDone ? (
                          <motion.span
                            key={`check-${current}`}
                            initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            exit={{ opacity: 0, scale: 0.6 }}
                            transition={stepTransition}
                            className="flex items-center justify-center"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </motion.span>
                        ) : (
                          <motion.span
                            key={`step-number-${current}`}
                            initial={{ opacity: 0.5 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={stepTransition}
                          >
                            {current}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.span>

                    <Text
                      asChild
                      variant="caption"
                      className={cn(
                        "mt-2 capitalize",
                        isActive ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      <span>{item.title}</span>
                    </Text>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col justify-center space-y-8">
          {isFinalizing ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={stepTransition}
              className="mx-auto w-full max-w-2xl px-1"
            >
              <motion.div
                className="pointer-events-none absolute right-0 h-40 w-40 rounded-full bg-primary/12 blur-3xl"
                animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.8, 0.5] }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <div className="relative space-y-5">
                <div className="flex flex-wrap justify-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/60 px-2.5 py-1 text-xs">
                    <Store className="size-3.5 text-muted-foreground" />
                    {storeName.trim()}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/60 px-2.5 py-1 text-xs">
                    <User className="size-3.5 text-muted-foreground" />
                    {employeeName.trim()}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/60 px-2.5 py-1 text-xs">
                    <span
                      className={cn(
                        "fi shrink-0 rounded-xs",
                        `fi-${country.toLowerCase()}`,
                      )}
                      aria-hidden="true"
                    />
                    {city.trim()}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/60 px-2.5 py-1 text-xs">
                    <SelectedStoreTypeIcon className="size-3.5 text-muted-foreground" />
                    {selectedStoreTypeLabel}
                  </span>
                </div>

                <div className="mt-6 space-y-2">
                  {finalizeStages.map((label, index) => {
                    const done = finalizeStageIndex > index;
                    const active = finalizeStageIndex === index;
                    return (
                      <motion.div
                        key={label}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05, duration: 0.22 }}
                        className="relative flex items-center justify-between px-1 py-1.5"
                      >
                        <Text
                          variant="muted"
                          className={cn(
                            done || active
                              ? "text-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          {label}
                        </Text>
                        <span className="relative flex h-5 w-5 items-center justify-center">
                          <AnimatePresence mode="wait" initial={false}>
                            {done ? (
                              <motion.span
                                key="done"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.16, ease: "linear" }}
                                className="absolute inset-0 flex items-center justify-center"
                              >
                                <Check className="h-4 w-4 text-emerald-500" />
                              </motion.span>
                            ) : active ? (
                              <motion.span
                                key="loading"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.16, ease: "linear" }}
                                className="absolute inset-0 flex items-center justify-center"
                              >
                                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                              </motion.span>
                            ) : (
                              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground/50" />
                            )}
                          </AnimatePresence>
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ) : null}

          {!isFinalizing ? (
            <AnimatePresence mode="wait" initial={false} custom={stepDirection}>
              <motion.div
                key={`stage-${step}`}
                custom={stepDirection}
                variants={stageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="space-y-8"
              >
                <motion.div
                  variants={cascadeContentVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  {step === 1 ? (
                    <div className="grid max-w-2xl gap-5">
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label>
                            {t("step1.storeName.label")}{" "}
                            <span className="text-destructive">*</span>
                          </Label>
                          <InputGroup>
                            <InputGroupAddon>
                              <Store className="text-muted-foreground" />
                            </InputGroupAddon>
                            <InputGroupInput
                              placeholder={t("step1.storeName.placeholder")}
                              value={storeName}
                              onChange={(e) => setStoreName(e.target.value)}
                            />
                          </InputGroup>
                        </div>

                        <div className="space-y-2">
                          <Label>
                            {t("step1.employeeName.label")}{" "}
                            <span className="text-destructive">*</span>
                          </Label>
                          <InputGroup>
                            <InputGroupAddon>
                              <User className="text-muted-foreground" />
                            </InputGroupAddon>
                            <InputGroupInput
                              placeholder={t("step1.employeeName.placeholder")}
                              value={employeeName}
                              onChange={(e) => setEmployeeName(e.target.value)}
                            />
                          </InputGroup>
                        </div>
                      </div>
                      <div className="grid gap-5">
                        <div className="space-y-2">
                          <Label>
                            {t("step1.city.label")}{" "}
                            <span className="text-destructive">*</span>
                          </Label>
                          {hasAutoDetectedCity ? (
                            <Text variant="caption">
                              {t("step1.city.autoDetectedHint")}
                            </Text>
                          ) : null}
                          <Popover
                            open={cityComboboxOpen}
                            onOpenChange={(open) => {
                              setCityComboboxOpen(open);
                              if (open) {
                                setCitySearch(city);
                              } else {
                                setCitySearch("");
                              }
                            }}
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={cityComboboxOpen}
                                className="h-10 w-full justify-between px-3 font-normal shadow-none"
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  <span
                                    className={cn(
                                      "fi shrink-0 rounded-xs",
                                      `fi-${country.toLowerCase()}`,
                                    )}
                                    aria-hidden="true"
                                  />
                                  <span
                                    className={cn(
                                      "truncate",
                                      city
                                        ? "text-foreground"
                                        : "text-muted-foreground",
                                    )}
                                  >
                                    {city || t("step1.city.selectOrSearch")}
                                  </span>
                                </span>
                                <ChevronsUpDown className="text-muted-foreground size-4 shrink-0" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              align="start"
                              className="w-(--radix-popover-trigger-width) p-0"
                            >
                              <Command shouldFilter={false}>
                                <div className="relative">
                                  <CommandInput
                                    placeholder={t("step1.city.searchPlaceholder")}
                                    value={citySearch}
                                    onValueChange={setCitySearch}
                                    className="pr-8"
                                  />
                                  {(citySearch || city) && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setHasAutoDetectedCity(false);
                                        setCity("");
                                        setCitySearch("");
                                      }}
                                      className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-sm p-0.5"
                                      aria-label={t("step1.city.clear")}
                                    >
                                      <X className="size-4" />
                                    </button>
                                  )}
                                </div>
                                <CommandList>
                                  <CommandEmpty>
                                    {t("step1.city.noResults")}
                                  </CommandEmpty>
                                  <CommandGroup heading={t("step1.city.suggestions")}>
                                    {citySuggestions.map((value) => (
                                      <CommandItem
                                        key={value}
                                        value={value}
                                        onSelect={() => {
                                          setHasAutoDetectedCity(false);
                                          setCity(value);
                                          setCityComboboxOpen(false);
                                        }}
                                      >
                                        <span className="truncate">
                                          {value}
                                        </span>
                                        <Check
                                          className={cn(
                                            "ml-auto size-4",
                                            city === value
                                              ? "opacity-100"
                                              : "opacity-0",
                                          )}
                                        />
                                      </CommandItem>
                                    ))}
                                    {citySearchTrimmed &&
                                      !citySearchAlreadyExists && (
                                        <CommandItem
                                          value={customCityLabel}
                                          onSelect={() => {
                                            setHasAutoDetectedCity(false);
                                            setCity(customCityLabel);
                                            setCityComboboxOpen(false);
                                          }}
                                        >
                                          <span className="truncate">
                                            {t("step1.city.useCustom", {
                                              city: customCityLabel,
                                            })}
                                          </span>
                                        </CommandItem>
                                      )}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {step === 2 ? (
                    <div className="max-w-2xl space-y-8">
                      <div className="space-y-2">
                        <Label>
                          {t("step2.storeType.label")}{" "}
                          <span className="text-destructive">*</span>
                        </Label>
                        <motion.div
                          className="grid gap-3 sm:grid-cols-2"
                          variants={staggerContainer}
                          initial="hidden"
                          animate="show"
                        >
                          {STORE_TYPES.map((type) => {
                            const active = storeType === type.value;
                            const Icon = type.icon;

                            return (
                              <motion.button
                                key={type.value}
                                type="button"
                                variants={staggerItem}
                                onClick={() => setStoreType(type.value)}
                                className={cn(
                                  "group relative flex cursor-pointer items-start gap-3 overflow-hidden rounded-xl p-2 text-left sm:p-4",
                                )}
                              >
                                <div
                                  className={cn(
                                    "pointer-events-none absolute inset-0 rounded-xl",
                                    type.accent,
                                  )}
                                />
                                <div
                                  className={cn(
                                    "pointer-events-none absolute inset-0 rounded-xl transition-opacity duration-200 ease-out",
                                    type.activeAccent,
                                    active
                                      ? "opacity-0"
                                      : "opacity-0 group-hover:opacity-45",
                                  )}
                                />
                                <motion.div
                                  className={cn(
                                    "pointer-events-none absolute inset-0 rounded-xl",
                                    type.activeAccent,
                                  )}
                                  initial={false}
                                  animate={{
                                    opacity: active ? 1 : 0,
                                    clipPath: active
                                      ? "circle(150% at 50% 50%)"
                                      : "circle(0% at 50% 50%)",
                                    filter: active ? "blur(0px)" : "blur(8px)",
                                  }}
                                  transition={{
                                    duration: 0.3,
                                    ease: [0.22, 1, 0.36, 1],
                                  }}
                                />

                                <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center self-center rounded-lg bg-transparent">
                                  <Icon
                                    className={cn(
                                      "h-4.5 w-4.5 transition-all duration-300 ease-out",
                                      active
                                        ? cn(
                                            "opacity-100",
                                            type.iconActiveColor,
                                          )
                                        : cn(
                                            "opacity-45 group-hover:opacity-85 group-hover:text-foreground/80!",
                                            type.iconColor,
                                          ),
                                    )}
                                  />
                                </div>

                                <div className="relative z-10 min-w-0">
                                  <Text weight="medium">
                                    {t(type.labelKey)}
                                  </Text>
                                  <Text variant="caption">
                                    {t(type.descriptionKey)}
                                  </Text>
                                </div>
                              </motion.button>
                            );
                          })}
                        </motion.div>
                      </div>

                      <div className="mx-auto w-full max-w-2xl space-y-2">
                        <Label>
                          {t("step2.employeeCount.label")}{" "}
                          <span className="text-destructive">*</span>
                        </Label>

                        <Select
                          value={employeeCount}
                          onValueChange={setEmployeeCount}
                        >
                          <SelectTrigger>
                            <SelectValue
                              placeholder={t("step2.employeeCount.placeholder")}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {EMPLOYEE_COUNTS.map((count) => (
                              <SelectItem key={count} value={count}>
                                {count}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  ) : null}

                  {step === 3 ? (
                    <div className="w-full max-w-2xl space-y-8">
                      <div className="space-y-2 rounded-lg border border-border/70 p-4">
                        <div className="space-y-3">
                          <Label>{t("step3.usesOtherPos.label")}</Label>
                          <Text variant="caption">
                            {t("step3.usesOtherPos.description")}
                          </Text>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant={usesPosSystem ? "default" : "outline"}
                              onClick={() => setUsesPosSystem(true)}
                              className="cursor-pointer"
                            >
                              {t("common.yes")}
                            </Button>
                            <Button
                              type="button"
                              className="cursor-pointer"
                              variant={!usesPosSystem ? "default" : "outline"}
                              onClick={() => setUsesPosSystem(false)}
                            >
                              {t("common.no")}
                            </Button>
                          </div>
                        </div>
                      </div>

                      <motion.div
                        initial={false}
                        animate={
                          usesPosSystem
                            ? {
                                height: "auto",
                                opacity: 1,
                                y: 0,
                                filter: "blur(0px)",
                              }
                            : {
                                height: 0,
                                opacity: 0,
                                y: -4,
                                filter: "blur(4px)",
                              }
                        }
                        transition={stepTransition}
                        className="overflow-hidden"
                        aria-hidden={!usesPosSystem}
                      >
                        <div className="space-y-2 pt-1">
                          <Label>{t("step3.previousPos.label")}</Label>
                          <InputGroup>
                            <InputGroupAddon>
                              <Computer className="text-muted-foreground" />
                            </InputGroupAddon>
                            <InputGroupInput
                              placeholder={t("step3.previousPos.placeholder")}
                              value={previousPosName}
                              onChange={(e) =>
                                setPreviousPosName(e.target.value)
                              }
                            />
                          </InputGroup>
                          <Text variant="caption">
                            {t("step3.previousPos.description")}
                          </Text>
                        </div>
                      </motion.div>
                    </div>
                  ) : null}
                </motion.div>

                <motion.div
                  variants={cascadeFooterVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="flex w-full max-w-2xl items-center justify-between"
                >
                  <div className="min-w-26">
                    {step > 1 ? (
                      <Button
                        variant="secondary"
                        className="cursor-pointer"
                        size={"lg"}
                        onClick={() => goToStep(Math.max(1, step - 1))}
                      >
                        {t("actions.back")}
                      </Button>
                    ) : null}
                  </div>

                  <div>
                    {step < 3 ? (
                      <Button
                        onClick={() => goToStep(step + 1)}
                        size={"lg"}
                        className="cursor-pointer"
                        disabled={
                          (step === 1 && !canContinueStep1) ||
                          (step === 2 && !canContinueStep2)
                        }
                      >
                        {t("actions.continue")}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        size={"lg"}
                        className="cursor-pointer"
                        onClick={handleFinalize}
                        disabled={createBusiness.isPending}
                      >
                        {createBusiness.isPending ? (
                          <>
                            <Sparkles className="h-4 w-4 animate-pulse" />
                            {t("actions.creating")}
                          </>
                        ) : (
                          t("actions.finish")
                        )}
                      </Button>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          ) : null}
        </div>
      </section>
    </div>
  );
}
