"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  CardTitle,
  PageTitle,
  SectionTitle,
  Text,
} from "@/components/common/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
  upsertStorePublicProfileAction,
  checkSlugAvailableAction,
  type StorePublicProfile,
  type StorePublicHour,
  useStore,
} from "@features/stores";
import { useProductsStore } from "@features/inventory";
import { PhoneNumberInput } from "@/components/ui/phone-number-input";
import { toast } from "sonner";
import { Trans, useTranslation } from "react-i18next";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import {
  IconBuilding,
  IconBone,
  IconBrandWhatsappFilled,
  IconBrush,
  IconBrandWhatsapp,
  IconCheck,
  IconClock,
  IconCopy,
  IconExternalLink,
  IconHammer,
  IconLink,
  IconLocationFilled,
  IconMail,
  IconMailFilled,
  IconMapPin,
  IconMedicineSyrup,
  IconMoon,
  IconNotebook,
  IconPhone,
  IconPhoneFilled,
  IconPhoto,
  IconShirt,
  IconShieldCheck,
  IconShoppingBag,
  IconSoup,
  IconSofa,
  IconDeviceTv,
  IconWorld,
} from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { shouldBypassNextImageOptimization } from "@/lib/image-utils";

// ---------------------------------------------------------------------------
// Business hours — display types & helpers
// ---------------------------------------------------------------------------

interface DaySchedule {
  day: string;
  enabled: boolean;
  from: string;
  to: string;
}

const timeOptions = [
  "12:00 AM",
  "12:30 AM",
  "01:00 AM",
  "01:30 AM",
  "02:00 AM",
  "02:30 AM",
  "03:00 AM",
  "03:30 AM",
  "04:00 AM",
  "04:30 AM",
  "05:00 AM",
  "05:30 AM",
  "06:00 AM",
  "06:30 AM",
  "07:00 AM",
  "07:30 AM",
  "08:00 AM",
  "08:30 AM",
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "01:00 PM",
  "01:30 PM",
  "02:00 PM",
  "02:30 PM",
  "03:00 PM",
  "03:30 PM",
  "04:00 PM",
  "04:30 PM",
  "05:00 PM",
  "05:30 PM",
  "06:00 PM",
  "06:30 PM",
  "07:00 PM",
  "07:30 PM",
  "08:00 PM",
  "08:30 PM",
  "09:00 PM",
  "09:30 PM",
  "10:00 PM",
  "10:30 PM",
  "11:00 PM",
  "11:30 PM",
];

/** "17:30" → "05:30 PM" */
function to12hOption(value: string): string {
  const [hStr = "08", mStr = "00"] = value.split(":");
  const h24 = parseInt(hStr, 10);
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 === 0 ? 12 : h24 > 12 ? h24 - 12 : h24;
  return `${String(h12).padStart(2, "0")}:${mStr} ${period}`;
}

/** "05:30 PM" → "17:30" */
function to24hFromOption(option: string): string {
  const parts = option.split(" ");
  const period = parts[1] ?? "AM";
  const [hStr = "08", mStr = "00"] = (parts[0] ?? "08:00").split(":");
  let h = parseInt(hStr, 10);
  if (period === "AM") h = h === 12 ? 0 : h;
  else h = h === 12 ? 12 : h + 12;
  return `${String(h).padStart(2, "0")}:${mStr}`;
}

// ---------------------------------------------------------------------------
// DayRow sub-component (original design)
// ---------------------------------------------------------------------------

interface DayRowProps {
  day: DaySchedule;
  fromLabel: string;
  toLabel: string;
  closedLabel: string;
  onToggle: () => void;
  onUpdateFrom: (value: string) => void;
  onUpdateTo: (value: string) => void;
}

function DayRow({
  day,
  fromLabel,
  toLabel,
  closedLabel,
  onToggle,
  onUpdateFrom,
  onUpdateTo,
}: DayRowProps) {
  return (
    <div className="flex max-md:flex-col h-20 md:h-10 gap-4">
      {/* Day toggle */}
      <div className="flex items-center gap-3 min-w-35">
        <Switch checked={day.enabled} onCheckedChange={onToggle} />
        <Label
          className={cn(
            day.enabled ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {day.day}
        </Label>
      </div>

      {/* Time selects or Closed */}
      {day.enabled ? (
        <div className="flex gap-4">
          <div className="flex-1 flex items-center gap-2">
            <Select value={day.from} onValueChange={onUpdateFrom}>
              <SelectTrigger className="h-10 max-md:w-full">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">
                    {fromLabel}
                  </span>
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent className="max-h-80 ">
                {timeOptions.map((time) => (
                  <SelectItem key={`from-${time}`} value={time}>
                    {time}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1 flex items-center gap-2">
            <Select value={day.to} onValueChange={onUpdateTo}>
              <SelectTrigger className="h-10 max-md:w-full">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">
                    {toLabel}
                  </span>
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent className="max-h-80">
                {timeOptions.map((time) => (
                  <SelectItem key={`to-${time}`} value={time}>
                    {time}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      ) : (
        <div className="flex h-10! md:w-80 items-center gap-2 px-4 bg-secondary rounded-lg">
          <IconMoon className="w-4 h-4 text-muted-foreground" />
          <span className="text-muted-foreground">{closedLabel}</span>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Form types
// ---------------------------------------------------------------------------

type HourFormValue = {
  day_of_week: number;
  open_time: string;
  close_time: string;
  is_closed: boolean;
};

type FormValues = {
  is_public: boolean;
  slug: string;
  description: string;
  business_type: string;
  public_phone: string;
  public_email: string;
  whatsapp_url: string;
  website_url: string;
  show_address: boolean;
  hours: HourFormValue[];
};

type SlugStatus =
  | "idle"
  | "checking"
  | "available"
  | "taken"
  | "invalid"
  | "reserved";

// ---------------------------------------------------------------------------
// Business types — keys + icons (labels come from i18n)
// ---------------------------------------------------------------------------

const BUSINESS_TYPES = [
  { key: "retail_clothing", icon: IconShirt },
  { key: "electronics", icon: IconDeviceTv },
  { key: "food_restaurant", icon: IconSoup },
  { key: "grocery", icon: IconShoppingBag },
  { key: "pharmacy", icon: IconMedicineSyrup },
  { key: "hardware", icon: IconHammer },
  { key: "beauty_salon", icon: IconBrush },
  { key: "stationery", icon: IconNotebook },
  { key: "pet_shop", icon: IconBone },
  { key: "home_decor", icon: IconSofa },
] as const;

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const DEFAULT_HOURS: HourFormValue[] = Array.from({ length: 7 }, (_, i) => ({
  day_of_week: i,
  open_time: "08:00",
  close_time: "18:00",
  is_closed: i === 0 || i === 6,
}));

const DESCRIPTION_MAX = 280;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function buildDefaultValues(profile: StorePublicProfile | null): FormValues {
  const hours: HourFormValue[] = DEFAULT_HOURS.map((defaultHour) => {
    const existing = profile?.hours?.find(
      (h) => h.day_of_week === defaultHour.day_of_week,
    );
    if (existing) {
      return {
        day_of_week: existing.day_of_week,
        open_time: existing.open_time ?? "08:00",
        close_time: existing.close_time ?? "18:00",
        is_closed: existing.is_closed,
      };
    }
    return defaultHour;
  });

  return {
    is_public: profile?.is_public ?? false,
    slug: profile?.slug ?? "",
    description: profile?.description ?? "",
    business_type: profile?.business_type ?? "",
    public_phone: profile?.public_phone ?? "",
    public_email: profile?.public_email ?? "",
    whatsapp_url: profile?.whatsapp_url ?? "",
    website_url: profile?.website_url ?? "",
    show_address: profile?.show_address ?? false,
    hours,
  };
}

/** Strip https:// for display in the website input addon */
function stripHttps(url: string) {
  return url.replace(/^https?:\/\//, "");
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

type BusinessPageCardsProps = {
  storeId: string;
  actorEmployeeId: string;
  profile: StorePublicProfile | null;
};

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function BusinessPageCards({
  storeId,
  actorEmployeeId,
  profile,
}: BusinessPageCardsProps) {
  const { t } = useTranslation("app-store-business-page");
  const params = useParams<{ lang: string }>();
  const queryClient = useQueryClient();
  const lang = typeof params?.lang === "string" ? params.lang : "es";

  const storeName = useStore((state) => state.activeStore?.name ?? "");
  const storeAddress = useStore(
    (state) =>
      (state.activeStore as { address?: string | null } | null)?.address ?? "",
  );
  const storeLogo = useStore(
    (state) =>
      (state.activeStore as { logo_url?: string | null } | null)?.logo_url ??
      "",
  );

  const suggestedSlug = storeName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 50);

  // Loading states
  const [isSavingInfo, setIsSavingInfo] = useState(false);
  const [isSavingContact, setIsSavingContact] = useState(false);
  const [isSavingHours, setIsSavingHours] = useState(false);
  const [isActivating, setIsActivating] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  // Slug dialog
  const [slugDialogOpen, setSlugDialogOpen] = useState(false);
  const [dialogSlug, setDialogSlug] = useState(profile?.slug ?? "");
  const [dialogSlugStatus, setDialogSlugStatus] = useState<SlugStatus>("idle");
  const [isSavingSlug, setIsSavingSlug] = useState(false);
  const dialogDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Copy URL state
  const [copied, setCopied] = useState(false);

  // Deactivate confirmation dialog
  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);

  const {
    register,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: buildDefaultValues(profile),
  });

  const slugValue = watch("slug");
  const isPublicValue = watch("is_public");
  const hoursValues = watch("hours");
  const descriptionValue = watch("description");
  const showAddressValue = watch("show_address");

  // ---------------------------------------------------------------------------
  // Slug dialog
  // ---------------------------------------------------------------------------

  const checkDialogSlug = useCallback(
    async (slug: string) => {
      if (!slug || slug === profile?.slug) {
        setDialogSlugStatus("idle");
        return;
      }
      setDialogSlugStatus("checking");
      const { data } = await checkSlugAvailableAction({
        slug,
        store_id: storeId,
      });
      if (!data) {
        setDialogSlugStatus("idle");
        return;
      }
      if (data.available) setDialogSlugStatus("available");
      else if (data.reason === "TAKEN") setDialogSlugStatus("taken");
      else if (data.reason === "INVALID_FORMAT") setDialogSlugStatus("invalid");
      else if (data.reason === "RESERVED") setDialogSlugStatus("reserved");
      else setDialogSlugStatus("taken");
    },
    [storeId, profile?.slug],
  );

  useEffect(() => {
    if (dialogDebounceRef.current) clearTimeout(dialogDebounceRef.current);
    dialogDebounceRef.current = setTimeout(
      () => checkDialogSlug(dialogSlug),
      600,
    );
    return () => {
      if (dialogDebounceRef.current) clearTimeout(dialogDebounceRef.current);
    };
  }, [dialogSlug, checkDialogSlug]);

  const dialogSlugStatusText: Record<SlugStatus, string> = {
    idle: "",
    checking: t("slug.checking"),
    available: t("slug.available"),
    taken: t("slug.taken"),
    invalid: t("slug.invalid"),
    reserved: t("slug.reserved"),
  };

  const dialogSlugStatusColor: Record<SlugStatus, string> = {
    idle: "",
    checking: "text-muted-foreground",
    available: "text-green-600",
    taken: "text-destructive",
    invalid: "text-destructive",
    reserved: "text-destructive",
  };

  // ---------------------------------------------------------------------------
  // Save helpers
  // ---------------------------------------------------------------------------

  function buildPayload(values: FormValues) {
    const hours: StorePublicHour[] = values.hours.map((h) => ({
      day_of_week: h.day_of_week,
      open_time: h.is_closed ? null : h.open_time || null,
      close_time: h.is_closed ? null : h.close_time || null,
      is_closed: h.is_closed,
    }));

    const websiteUrl = values.website_url
      ? values.website_url.startsWith("http")
        ? values.website_url
        : `https://${values.website_url}`
      : null;

    return {
      store_id: storeId,
      actor_employee_id: actorEmployeeId,
      slug: values.slug || null,
      is_public: values.is_public,
      description: values.description || null,
      public_phone: values.public_phone || null,
      public_email: values.public_email || null,
      whatsapp_url: values.whatsapp_url || null,
      website_url: websiteUrl,
      show_address: values.show_address,
      business_type: values.business_type || null,
      hours,
    };
  }

  async function saveSection(setLoading: (v: boolean) => void) {
    setLoading(true);
    try {
      const { error } = await upsertStorePublicProfileAction(
        buildPayload(getValues()),
      );
      if (error) {
        toast.error(t("toasts.saveError"));
      } else {
        toast.success(t("toasts.saveSuccess"));
      }
    } catch {
      toast.error(t("toasts.saveError"));
    } finally {
      setLoading(false);
    }
  }

  async function saveSlugFromDialog() {
    if (
      !dialogSlug ||
      dialogSlugStatus === "taken" ||
      dialogSlugStatus === "invalid" ||
      dialogSlugStatus === "reserved"
    )
      return;
    setIsSavingSlug(true);
    try {
      const { error } = await upsertStorePublicProfileAction(
        buildPayload({ ...getValues(), slug: dialogSlug }),
      );
      if (error) {
        toast.error(t("toasts.saveError"));
      } else {
        setValue("slug", dialogSlug);
        setSlugDialogOpen(false);
        setDialogSlugStatus("idle");
        toast.success(t("toasts.saveSuccess"));
      }
    } catch {
      toast.error(t("toasts.saveError"));
    } finally {
      setIsSavingSlug(false);
    }
  }

  async function activatePage() {
    setIsActivating(true);
    try {
      const { error } = await upsertStorePublicProfileAction({
        ...buildPayload(getValues()),
        is_public: true,
      });
      if (error) {
        toast.error(t("toasts.saveError"));
      } else {
        setValue("is_public", true);
        queryClient.invalidateQueries({ queryKey: ["store-public-profile"] });
        toast.success(t("toasts.saveSuccess"));
      }
    } catch {
      toast.error(t("toasts.saveError"));
    } finally {
      setIsActivating(false);
    }
  }

  async function deactivatePage() {
    setIsDeactivating(true);
    try {
      const { error } = await upsertStorePublicProfileAction({
        ...buildPayload(getValues()),
        is_public: false,
      });
      if (error) {
        toast.error(t("toasts.saveError"));
      } else {
        setValue("is_public", false);
        queryClient.invalidateQueries({ queryKey: ["store-public-profile"] });
        toast.success(t("toasts.saveSuccess"));
      }
    } catch {
      toast.error(t("toasts.saveError"));
    } finally {
      setIsDeactivating(false);
    }
  }

  function copyPublicUrl() {
    const url = `https://martpos.com/s/${slugValue}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const DAY_KEYS = ["0", "1", "2", "3", "4", "5", "6"] as const;
  const articleLang = ["es", "es-CO", "en"].includes(lang) ? lang : "en";
  const blogUrl = `https://martpos.app/${articleLang}/blog/public-business-page`;
  const previewSlug = slugValue || profile?.slug || "";

  const allProducts = useProductsStore((s) => s.allProducts);
  const previewProducts = allProducts.slice(0, 4);

  // ---------------------------------------------------------------------------
  // Inactive state
  // ---------------------------------------------------------------------------

  if (!isPublicValue) {
    const previewBusinessType = watch("business_type");
    const previewDescription = watch("description");
    const previewPhone = watch("public_phone");
    const previewEmail = watch("public_email");
    const previewWhatsApp = watch("whatsapp_url");
    const previewWebsite = watch("website_url");
    const previewHours = watch("hours");

    return (
      <div className="flex flex-col lg:flex-row gap-10 p-4 sm:p-8 min-h-[calc(100svh-10rem)] items-center justify-center">
        {/* Left — text + actions */}
        <div className="flex flex-col max-md:pt-20 items-center text-center lg:items-start lg:text-left gap-6 max-w-sm">
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-semibold">{t("inactive.title")}</h2>
            <p className="text-sm text-balance text-muted-foreground">
              {t("inactive.description")}
            </p>
          </div>
          <div className="flex flex-wrap justify-center lg:justify-start items-center gap-3">
            <Button
              type="button"
              disabled={isActivating}
              onClick={activatePage}
            >
              {isActivating ? t("actions.activating") : t("actions.activate")}
            </Button>
            <Button type="button" variant="link" asChild>
              <a
                href={blogUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2"
              >
                {t("actions.readMore")}
                <IconExternalLink className="size-4" />
              </a>
            </Button>
          </div>
        </div>

        {/* Right — real page preview (scaled down) */}
        <div className="flex flex-col items-center gap-3 shrink-0">
          {/* Outer clipping frame wrapper — fade sits outside overflow-hidden */}
          <div className="relative w-[320px] h-130 select-none pointer-events-none">
            {/* Frame */}
            <div className="absolute inset-0 rounded-2xl border bg-background overflow-hidden">
              {/* Browser bar */}
              <div className="bg-muted/60 px-3 py-2 flex items-center gap-2 border-b z-10 relative">
                <div className="flex gap-1" />
                <div className="flex-1 bg-background/80 rounded text-[10px] text-muted-foreground px-2 py-0.5 text-center truncate">
                  martpos.com/s/{previewSlug || suggestedSlug || "tu-tienda"}
                </div>
              </div>

              {/* Scaled real content */}
              <div
                className="absolute left-0 right-0 bottom-0"
                style={{ top: 33 }}
              >
                <div
                  style={{
                    transform: "scale(0.5)",
                    transformOrigin: "top left",
                    width: "200%",
                    height: "200%",
                    overflowY: "auto",
                    background: "var(--background)",
                  }}
                >
                  {/* ── Store header ── */}
                  <div className="mx-auto flex justify-between max-w-4xl px-4 py-5">
                    <div className="flex items-center gap-4">
                      {storeLogo ? (
                        <div className="relative h-20 w-20 shrink-0">
                          <Image
                            src={storeLogo}
                            alt={storeName}
                            fill
                            className="rounded-2xl object-cover"
                            sizes="80px"
                            unoptimized={shouldBypassNextImageOptimization(
                              storeLogo,
                            )}
                          />
                        </div>
                      ) : (
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-muted text-2xl font-bold text-muted-foreground">
                          {(storeName || "M").charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h1 className="text-lg font-semibold">
                            {storeName || "Tu tienda"}
                          </h1>
                          {profile?.is_verified && (
                            <Badge variant="secondary" className="gap-1">
                              <IconShieldCheck className="h-3 w-3" />
                            </Badge>
                          )}
                        </div>
                        {previewBusinessType && (
                          <p className="text-sm text-muted-foreground">
                            {t(`businessTypes.${previewBusinessType}` as any)}
                          </p>
                        )}
                        {storeAddress && (
                          <p className="flex items-center gap-1 text-sm text-muted-foreground">
                            {storeAddress}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ── Action buttons ── */}
                  {(previewWhatsApp ||
                    previewPhone ||
                    previewWebsite ||
                    storeAddress ||
                    previewEmail) &&
                    (() => {
                      const items = [
                        storeAddress,
                        previewWhatsApp,
                        previewWebsite,
                        previewPhone,
                        previewEmail,
                      ].filter(Boolean);
                      const cols = Math.min(items.length, 5);
                      return (
                        <div
                          className="mx-auto max-w-4xl px-4"
                          style={{
                            display: "grid",
                            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                            gap: "1rem",
                          }}
                        >
                          {storeAddress && (
                            <button className="inline-flex items-center justify-center gap-2 rounded-md bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground">
                              <IconLocationFilled className="size-4" />
                            </button>
                          )}
                          {previewWhatsApp && (
                            <button className="inline-flex items-center justify-center gap-2 rounded-md bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground">
                              <IconBrandWhatsappFilled className="size-4" />
                            </button>
                          )}
                          {previewWebsite && (
                            <button className="inline-flex items-center justify-center gap-2 rounded-md bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground">
                              <IconWorld className="size-4" />
                            </button>
                          )}
                          {previewPhone && (
                            <button className="inline-flex items-center justify-center gap-2 rounded-md bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground">
                              <IconPhoneFilled className="size-4" />
                            </button>
                          )}
                          {previewEmail && (
                            <button className="inline-flex items-center justify-center gap-2 rounded-md bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground">
                              <IconMailFilled className="size-4" />
                            </button>
                          )}
                        </div>
                      );
                    })()}

                  <div className="mx-auto max-w-4xl px-4 py-6 space-y-8">
                    {/* ── Products ── */}
                    <section>
                      <SectionTitle>Productos</SectionTitle>
                      {previewProducts && previewProducts.length > 0 ? (
                        <div className="flex gap-3 overflow-hidden mt-3">
                          {previewProducts.slice(0, 4).map((product) => (
                            <div
                              key={product.id}
                              className="shrink-0 w-32 space-y-1.5"
                            >
                              <div className="aspect-square rounded-xl overflow-hidden bg-muted">
                                {product.image_url ? (
                                  <Image
                                    src={product.image_url}
                                    alt={product.name}
                                    width={128}
                                    height={128}
                                    className="w-full h-full object-cover"
                                    unoptimized={shouldBypassNextImageOptimization(
                                      product.image_url,
                                    )}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <IconPhoto className="size-8 text-muted-foreground/30" />
                                  </div>
                                )}
                              </div>
                              <p className="text-xs font-medium line-clamp-2">
                                {product.name}
                              </p>
                              <p className="text-xs font-semibold text-primary">
                                {product.price.toLocaleString()}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex gap-3 mt-3">
                          {[1, 2, 3].map((i) => (
                            <div key={i} className="shrink-0 w-32 space-y-1.5">
                              <div className="aspect-square rounded-xl bg-muted" />
                              <div className="h-3 w-3/4 bg-muted rounded" />
                              <div className="h-3 w-1/2 bg-muted rounded" />
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    {/* ── About ── */}
                    {previewDescription && (
                      <section>
                        <SectionTitle>Sobre nosotros</SectionTitle>
                        <Text variant="muted">{previewDescription}</Text>
                      </section>
                    )}

                    {/* ── Hours ── */}
                    <section className="space-y-2">
                      <SectionTitle>Horarios</SectionTitle>
                      <div className="space-y-1">
                        {previewHours.map((hour) => {
                          const dayKey = DAY_KEYS[hour.day_of_week];
                          return (
                            <div
                              key={hour.day_of_week}
                              className="flex justify-between text-sm"
                            >
                              <span className="text-muted-foreground">
                                {t(`hours.days.${dayKey}` as any)}
                              </span>
                              <span
                                className={
                                  hour.is_closed
                                    ? "text-muted-foreground"
                                    : "font-medium"
                                }
                              >
                                {hour.is_closed
                                  ? t("hours.closed")
                                  : `${to12hOption(hour.open_time)} – ${to12hOption(hour.close_time)}`}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* ── Details ── */}
                    <section className="space-y-2">
                      <SectionTitle>Detalles</SectionTitle>
                      <div className="space-y-2">
                        {previewPhone && (
                          <div className="flex items-center gap-2 text-sm">
                            <IconPhone className="h-4 w-4 text-muted-foreground" />
                            <span>{previewPhone}</span>
                          </div>
                        )}
                        {previewEmail && (
                          <div className="flex items-center gap-2 text-sm">
                            <IconMail className="h-4 w-4 text-muted-foreground" />
                            <span>{previewEmail}</span>
                          </div>
                        )}
                        {previewWhatsApp && (
                          <div className="flex items-center gap-2 text-sm">
                            <IconBrandWhatsapp className="h-4 w-4 text-muted-foreground" />
                            <span>WhatsApp</span>
                          </div>
                        )}
                        {previewWebsite && (
                          <div className="flex items-center gap-2 text-sm">
                            <IconWorld className="h-4 w-4 text-muted-foreground" />
                            <span>{previewWebsite}</span>
                          </div>
                        )}
                        {storeAddress && (
                          <div className="flex items-center gap-2 text-sm">
                            <IconMapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
                            <span>{storeAddress}</span>
                          </div>
                        )}
                      </div>
                    </section>
                  </div>

                  {/* ── Footer ── */}
                  <footer className="py-6 text-center">
                    <p className="text-xs text-muted-foreground">
                      Potenciado por{" "}
                      <span className="font-medium">martpos.app</span>
                    </p>
                  </footer>
                </div>
              </div>
            </div>
            {/* Bottom fade — outside overflow-hidden so it covers border + shadow */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-background via-background/90 to-transparent rounded-b-2xl" />
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Active page — cards layout
  // ---------------------------------------------------------------------------

  return (
    <div className="flex flex-col gap-4">
      <div className="px-4 pt-4 sm:px-6 sm:pt-6">
        <PageTitle>{t("title")}</PageTitle>
        <Text variant="muted">{t("description")}</Text>
      </div>
      <div className="px-4 pb-4 flex flex-col gap-4">
        {/* ── Card 1: Store info (logo, name, address) ── */}
        <Card>
          <CardHeader>
            <CardTitle>{t("sections.info")}</CardTitle>
            <CardDescription>
              <Trans
                i18nKey="fields.isPublicDescription"
                ns="app-store-business-page"
                components={{
                  1: (
                    <Link
                      href={`/${lang}/store/settings`}
                      className="underline underline-offset-4 hover:text-foreground transition-colors"
                    />
                  ),
                }}
              />
            </CardDescription>
            <CardAction>
              <Avatar className="size-12 rounded-lg border">
                <AvatarImage src={storeLogo} alt={storeName} />
                <AvatarFallback className="rounded-lg text-sm font-semibold">
                  {storeName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field>
              <FieldLabel>{t("fields.storeName")}</FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <IconBuilding className="size-4" />
                </InputGroupAddon>
                <InputGroupInput
                  value={storeName}
                  readOnly
                  disabled
                  placeholder={t("fields.storeName")}
                />
              </InputGroup>
              <FieldDescription>
                {t("fields.storeNameDescription")}
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel>{t("fields.address")}</FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <IconMapPin className="size-4" />
                </InputGroupAddon>
                <InputGroupInput
                  value={storeAddress ?? ""}
                  readOnly
                  disabled
                  placeholder={t("fields.address")}
                />
              </InputGroup>
            </Field>

            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="show-address-switch">
                  {t("fields.showAddress")}
                </FieldLabel>
                <FieldDescription>
                  {t("fields.showAddressDescription")}
                </FieldDescription>
              </FieldContent>
              <Switch
                id="show-address-switch"
                checked={showAddressValue}
                onCheckedChange={(v) => setValue("show_address", v)}
              />
            </Field>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button
              type="button"
              disabled={isSavingInfo}
              onClick={() => saveSection(setIsSavingInfo)}
            >
              {isSavingInfo ? t("actions.saving") : t("actions.save")}
            </Button>
          </CardFooter>
        </Card>

        {/* ── Card 2: Public URL ── */}
        <Card>
          <CardHeader>
            <CardTitle>{t("sections.publicUrl")}</CardTitle>
            <CardDescription>
              {t("fields.publicUrlDescription")}
            </CardDescription>
            <CardAction>
              {slugValue && (
                <Button type="button" variant="ghost" size="icon" asChild>
                  <Link
                    href={`/${lang}/s/${slugValue}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("actions.preview")}
                    title={t("actions.preview")}
                  >
                    <IconExternalLink className="size-4" />
                  </Link>
                </Button>
              )}
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <InputGroup className="flex-1">
                <InputGroupAddon>
                  <IconLink className="size-4" />
                </InputGroupAddon>
                <InputGroupInput
                  value={slugValue ? `martpos.com/s/${slugValue}` : ""}
                  readOnly
                  disabled
                  placeholder="martpos.com/s/tu-tienda"
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    aria-label={t("fields.copyUrl")}
                    title={t("fields.copyUrl")}
                    size="icon-xs"
                    onClick={copyPublicUrl}
                    disabled={!slugValue}
                  >
                    {copied ? (
                      <IconCheck className="size-3.5" />
                    ) : (
                      <IconCopy className="size-3.5" />
                    )}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>

              <Button
                type="button"
                variant="default"
                className="gap-1.5 shrink-0"
                onClick={() => {
                  setDialogSlug(slugValue);
                  setDialogSlugStatus("idle");
                  setSlugDialogOpen(true);
                }}
              >
                {t("actions.changeSlug")}
              </Button>
            </div>
          </CardContent>

          {/* Slug change dialog */}
          <AlertDialog open={slugDialogOpen} onOpenChange={setSlugDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t("slug.changeTitle")}</AlertDialogTitle>
              </AlertDialogHeader>

              {profile?.can_change_slug === false ? (
                <div className="flex items-start gap-3 rounded-lg bg-muted p-4">
                  <IconClock className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">
                      {t("slug.cooldownTitle")}
                    </p>
                    {profile.slug_next_change_at && (
                      <p className="text-sm text-muted-foreground">
                        {t("slug.cooldownDescription", {
                          date: new Date(
                            profile.slug_next_change_at,
                          ).toLocaleDateString(lang, {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }),
                        })}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-3 py-2">
                  <Field>
                    <FieldLabel>{t("fields.slug")}</FieldLabel>
                    <InputGroup className="gap-0 space-x-0">
                      <InputGroupAddon>
                        <InputGroupText className="text-xs">
                          {t("fields.slugPrefix")}
                        </InputGroupText>
                      </InputGroupAddon>
                      <InputGroupInput
                        className="pl-0!"
                        value={dialogSlug}
                        onChange={(e) => setDialogSlug(e.target.value)}
                        placeholder={suggestedSlug || "mi-tienda"}
                        autoFocus
                      />
                    </InputGroup>
                    {dialogSlugStatus !== "idle" && (
                      <p
                        className={`text-xs ${dialogSlugStatusColor[dialogSlugStatus]}`}
                      >
                        {dialogSlugStatusText[dialogSlugStatus]}
                      </p>
                    )}
                  </Field>
                </div>
              )}

              <AlertDialogFooter>
                <AlertDialogCancel>{t("actions.cancel")}</AlertDialogCancel>
                {profile?.can_change_slug !== false && (
                  <Button
                    type="button"
                    disabled={
                      isSavingSlug ||
                      !dialogSlug ||
                      dialogSlug === slugValue ||
                      dialogSlugStatus === "taken" ||
                      dialogSlugStatus === "invalid" ||
                      dialogSlugStatus === "reserved" ||
                      dialogSlugStatus === "checking"
                    }
                    onClick={saveSlugFromDialog}
                  >
                    {isSavingSlug ? t("actions.saving") : t("actions.save")}
                  </Button>
                )}
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Card>

        {/* ── Card 3: Contact info ── */}
        <Card>
          <CardHeader>
            <CardTitle>{t("sections.contact")}</CardTitle>
            <CardDescription>{t("fields.contactDescription")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Business type */}
            <Field>
              <FieldLabel htmlFor="business-type-select">
                {t("fields.businessType")}
              </FieldLabel>
              <Select
                value={watch("business_type")}
                onValueChange={(v) => setValue("business_type", v)}
              >
                <SelectTrigger id="business-type-select" className="w-full">
                  <SelectValue
                    placeholder={t("fields.businessTypePlaceholder")}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {BUSINESS_TYPES.map(({ key, icon: Icon }) => (
                      <SelectItem key={key} value={key}>
                        <div className="flex items-center gap-2">
                          <Icon className="size-4 text-muted-foreground shrink-0" />
                          {t(`businessTypes.${key}` as any)}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldDescription>
                {t("fields.businessTypeDescription")}
              </FieldDescription>
            </Field>

            {/* About / Description */}
            <Field>
              <FieldLabel htmlFor="description-textarea">
                {t("fields.description")}
              </FieldLabel>
              <InputGroup>
                <InputGroupTextarea
                  id="description-textarea"
                  rows={3}
                  placeholder={t("fields.descriptionPlaceholder")}
                  maxLength={DESCRIPTION_MAX}
                  {...register("description", {
                    maxLength: {
                      value: DESCRIPTION_MAX,
                      message: t("fields.descriptionMax", {
                        max: DESCRIPTION_MAX,
                      }),
                    },
                  })}
                />
                <InputGroupAddon align="block-end">
                  <InputGroupText
                    className={
                      descriptionValue.length >= DESCRIPTION_MAX
                        ? "text-destructive"
                        : ""
                    }
                  >
                    {descriptionValue.length}/{DESCRIPTION_MAX}
                  </InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              {errors.description && (
                <FieldError>{errors.description.message}</FieldError>
              )}
            </Field>

            {/* Public phone */}
            <Field>
              <FieldLabel htmlFor="public-phone-input">
                {t("fields.publicPhone")}
              </FieldLabel>
              <PhoneNumberInput
                id="public-phone-input"
                value={watch("public_phone")}
                onChange={(v) => setValue("public_phone", v)}
                placeholder={t("fields.phonePlaceholder")}
              />
              <FieldDescription>
                {t("fields.phoneDescription")}
              </FieldDescription>
            </Field>

            {/* Email */}
            <Field>
              <FieldLabel htmlFor="email-input">
                {t("fields.publicEmail")}
              </FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <IconMail className="size-4" />
                </InputGroupAddon>
                <InputGroupInput
                  id="email-input"
                  type="email"
                  placeholder={t("fields.emailPlaceholder")}
                  {...register("public_email", {
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: t("fields.emailInvalid"),
                    },
                  })}
                />
              </InputGroup>
              {errors.public_email && (
                <FieldError>{errors.public_email.message}</FieldError>
              )}
            </Field>

            {/* WhatsApp */}
            <Field>
              <FieldLabel htmlFor="whatsapp-input">
                {t("fields.whatsappUrl")}
              </FieldLabel>
              <PhoneNumberInput
                id="whatsapp-input"
                value={watch("whatsapp_url")}
                onChange={(v) => setValue("whatsapp_url", v)}
                placeholder={t("fields.whatsappPlaceholder")}
              />
              <FieldDescription>
                {t("fields.whatsappDescription")}
              </FieldDescription>
            </Field>

            {/* Website */}
            <Field>
              <FieldLabel htmlFor="website-input">
                {t("fields.websiteUrl")}
              </FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <InputGroupText className="select-none">
                    https://
                  </InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  id="website-input"
                  placeholder={t("fields.websitePlaceholder")}
                  value={stripHttps(watch("website_url"))}
                  onChange={(e) =>
                    setValue("website_url", `https://${e.target.value}`)
                  }
                />
              </InputGroup>
              <FieldDescription>
                {t("fields.websiteDescription")}
              </FieldDescription>
            </Field>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button
              type="button"
              disabled={isSavingContact}
              onClick={() => saveSection(setIsSavingContact)}
            >
              {isSavingContact ? t("actions.saving") : t("actions.save")}
            </Button>
          </CardFooter>
        </Card>

        {/* ── Card 4: Business hours ── */}
        <Card>
          <CardHeader>
            <CardTitle>{t("sections.hours")}</CardTitle>
            <CardDescription>{t("fields.hoursDescription")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {hoursValues.map((hour, index) => {
              const dayKey = DAY_KEYS[hour.day_of_week];
              const dayLabel = t(`hours.days.${dayKey}` as any);
              const displayDay: DaySchedule = {
                day: dayLabel,
                enabled: !hour.is_closed,
                from: to12hOption(hour.open_time),
                to: to12hOption(hour.close_time),
              };
              return (
                <DayRow
                  key={hour.day_of_week}
                  day={displayDay}
                  fromLabel={t("hours.from")}
                  toLabel={t("hours.to")}
                  closedLabel={t("hours.closed")}
                  onToggle={() => {
                    const current = getValues("hours");
                    setValue(
                      "hours",
                      current.map((h, i) =>
                        i === index ? { ...h, is_closed: !h.is_closed } : h,
                      ),
                    );
                  }}
                  onUpdateFrom={(value) => {
                    const current = getValues("hours");
                    setValue(
                      "hours",
                      current.map((h, i) =>
                        i === index
                          ? { ...h, open_time: to24hFromOption(value) }
                          : h,
                      ),
                    );
                  }}
                  onUpdateTo={(value) => {
                    const current = getValues("hours");
                    setValue(
                      "hours",
                      current.map((h, i) =>
                        i === index
                          ? { ...h, close_time: to24hFromOption(value) }
                          : h,
                      ),
                    );
                  }}
                />
              );
            })}
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button
              type="button"
              disabled={isSavingHours}
              onClick={() => saveSection(setIsSavingHours)}
            >
              {isSavingHours ? t("actions.saving") : t("actions.save")}
            </Button>
          </CardFooter>
        </Card>

        {/* ── Card 5: Deactivate ── */}
        <Card className="border-destructive/40">
          <CardHeader>
            <CardTitle className="text-destructive">
              {t("sections.deactivate")}
            </CardTitle>
            <CardDescription>
              {t("actions.deactivateDescription")}
            </CardDescription>
            <CardAction>
              <Button
                type="button"
                variant="destructive"
                onClick={() => setDeactivateDialogOpen(true)}
              >
                {t("actions.deactivate")}
              </Button>
            </CardAction>
          </CardHeader>
        </Card>

        {/* ── Deactivate confirmation dialog ── */}
        <AlertDialog
          open={deactivateDialogOpen}
          onOpenChange={setDeactivateDialogOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("deactivate.dialogTitle")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("deactivate.dialogDescription")}
              </AlertDialogDescription>
            </AlertDialogHeader>

            <ul className="my-1 space-y-2 rounded-lg bg-destructive/5 p-4 text-sm text-destructive">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0">•</span>
                {t("deactivate.consequence1")}
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0">•</span>
                {t("deactivate.consequence2")}
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0">•</span>
                {t("deactivate.consequence3")}
              </li>
            </ul>

            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeactivating}>
                {t("actions.cancel")}
              </AlertDialogCancel>
              <Button
                type="button"
                variant="destructive"
                disabled={isDeactivating}
                onClick={async () => {
                  await deactivatePage();
                  setDeactivateDialogOpen(false);
                }}
              >
                {isDeactivating
                  ? t("actions.deactivating")
                  : t("deactivate.confirm")}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
