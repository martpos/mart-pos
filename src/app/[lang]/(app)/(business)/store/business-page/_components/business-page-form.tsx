"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { CardTitle, PageTitle, Text } from "@/components/common/typography";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  upsertStorePublicProfileAction,
  checkSlugAvailableAction,
  type StorePublicProfile,
  type StorePublicHour,
} from "@features/stores";
import {
  IconBriefcase,
  IconBrandWhatsapp,
  IconClock,
  IconEdit,
  IconExternalLink,
  IconLock,
  IconMail,
  IconMapPin,
  IconPhone,
  IconWorld,
  IconWorldWww,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useParams } from "next/navigation";
import { useStore, useStoreDateFormatter } from "@features/stores";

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

const DEFAULT_HOURS: HourFormValue[] = Array.from({ length: 7 }, (_, i) => ({
  day_of_week: i,
  open_time: "08:00",
  close_time: "18:00",
  is_closed: i === 0 || i === 6,
}));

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

// Converts "HH:MM" (24h) → { display: "HH:MM" (12h), period: "AM"|"PM" }
function parse24h(value: string): {
  h12: string;
  min: string;
  period: "AM" | "PM";
} {
  const [hStr = "08", mStr = "00"] = value.split(":");
  const h24 = parseInt(hStr, 10);
  const period: "AM" | "PM" = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 === 0 ? 12 : h24 > 12 ? h24 - 12 : h24;
  return { h12: String(h12).padStart(2, "0"), min: mStr, period };
}

function to24h(h12: string, min: string, period: "AM" | "PM"): string {
  let h = parseInt(h12, 10);
  if (period === "AM") h = h === 12 ? 0 : h;
  else h = h === 12 ? 12 : h + 12;
  return `${String(h).padStart(2, "0")}:${min}`;
}

function TimeInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const { h12, min, period } = parse24h(value);
  const [draft, setDraft] = useState(`${h12}:${min}`);

  // Keep draft in sync when value changes externally
  useEffect(() => {
    const { h12: newH, min: newM } = parse24h(value);
    setDraft(`${newH}:${newM}`);
  }, [value]);

  const commit = (raw: string) => {
    const match = raw.match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return;
    const h = parseInt(match[1], 10);
    const m = match[2];
    if (h < 1 || h > 12 || !["00", "15", "30", "45"].includes(m)) return;
    onChange(to24h(String(h).padStart(2, "0"), m, period));
  };

  return (
    <InputGroup className="w-fit">
      <InputGroupInput
        type="text"
        inputMode="numeric"
        placeholder="08:00"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        className="text-xs"
      />
      <InputGroupAddon align="inline-end" className="pr-1.25">
        <Select
          value={period}
          onValueChange={(p) => onChange(to24h(h12, min, p as "AM" | "PM"))}
        >
          <SelectTrigger className="h-full outline  rounded-l-none border border-y-0 border-r-0 bg-muted px-2 text-xs shadow-none focus:ring-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="AM" className="text-xs">
              AM
            </SelectItem>
            <SelectItem value="PM" className="text-xs">
              PM
            </SelectItem>
          </SelectContent>
        </Select>
      </InputGroupAddon>
    </InputGroup>
  );
}

type SlugStatus =
  | "idle"
  | "checking"
  | "available"
  | "taken"
  | "invalid"
  | "reserved";

type BusinessPageFormProps = {
  storeId: string;
  actorEmployeeId: string;
  profile: StorePublicProfile | null;
};

export function BusinessPageForm({
  storeId,
  actorEmployeeId,
  profile,
}: BusinessPageFormProps) {
  const { t } = useTranslation("app-store-business-page");
  const params = useParams<{ lang: string }>();
  const lang = typeof params?.lang === "string" ? params.lang : "es";
  const { formatDateOnly } = useStoreDateFormatter();
  const storeName = useStore((state) => state.activeStore?.name ?? "");

  const suggestedSlug = storeName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 50);

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingContact, setIsSavingContact] = useState(false);
  const [isSavingHours, setIsSavingHours] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [slugStatus, setSlugStatus] = useState<SlugStatus>("idle");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [slugDialogOpen, setSlugDialogOpen] = useState(false);
  const [dialogSlug, setDialogSlug] = useState(profile?.slug ?? "");
  const [dialogSlugStatus, setDialogSlugStatus] = useState<SlugStatus>("idle");
  const dialogDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isSavingSlug, setIsSavingSlug] = useState(false);

  const {
    register,
    watch,
    setValue,
    getValues,
    formState: { errors },
    trigger,
  } = useForm<FormValues>({
    defaultValues: buildDefaultValues(profile),
  });

  const slugValue = watch("slug");
  const isPublicValue = watch("is_public");
  const hoursValues = watch("hours");

  const checkSlug = useCallback(
    async (slug: string) => {
      if (!slug) {
        setSlugStatus("idle");
        return;
      }
      setSlugStatus("checking");
      const { data } = await checkSlugAvailableAction({
        slug,
        store_id: storeId,
      });
      if (!data) {
        setSlugStatus("idle");
        return;
      }
      if (data.available) {
        setSlugStatus("available");
      } else if (data.reason === "TAKEN") {
        setSlugStatus("taken");
      } else if (data.reason === "INVALID_FORMAT") {
        setSlugStatus("invalid");
      } else if (data.reason === "RESERVED") {
        setSlugStatus("reserved");
      } else {
        setSlugStatus("taken");
      }
    },
    [storeId],
  );

  useEffect(() => {
    if (slugValue === (profile?.slug ?? "")) {
      setSlugStatus("idle");
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      checkSlug(slugValue);
    }, 600);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [slugValue, profile?.slug, checkSlug]);

  const slugStatusColor = {
    idle: "text-muted-foreground",
    checking: "text-muted-foreground",
    available: "text-green-600",
    taken: "text-red-500",
    invalid: "text-red-500",
    reserved: "text-red-500",
  }[slugStatus];

  const slugStatusText = {
    idle: "",
    checking: t("slug.checking"),
    available: t("slug.available"),
    taken: t("slug.taken"),
    invalid: t("slug.invalid"),
    reserved: t("slug.reserved"),
  }[slugStatus];

  const checkDialogSlug = useCallback(
    async (slug: string) => {
      if (!slug || slug === profile?.slug) {
        setDialogSlugStatus("idle");
        return;
      }
      setDialogSlugStatus("checking");
      const { data } = await checkSlugAvailableAction({ slug, store_id: storeId });
      if (!data) { setDialogSlugStatus("idle"); return; }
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
    dialogDebounceRef.current = setTimeout(() => checkDialogSlug(dialogSlug), 600);
    return () => { if (dialogDebounceRef.current) clearTimeout(dialogDebounceRef.current); };
  }, [dialogSlug, checkDialogSlug]);

  const saveSlugFromDialog = async () => {
    if (!dialogSlug || dialogSlugStatus === "taken" || dialogSlugStatus === "invalid" || dialogSlugStatus === "reserved") return;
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
  };

  const buildPayload = (values: FormValues) => {
    const hours: StorePublicHour[] = values.hours.map((h) => ({
      day_of_week: h.day_of_week,
      open_time: h.is_closed ? null : h.open_time || null,
      close_time: h.is_closed ? null : h.close_time || null,
      is_closed: h.is_closed,
    }));
    return {
      store_id: storeId,
      actor_employee_id: actorEmployeeId,
      slug: values.slug || null,
      is_public: values.is_public,
      description: values.description || null,
      public_phone: values.public_phone || null,
      public_email: values.public_email || null,
      whatsapp_url: values.whatsapp_url || null,
      website_url: values.website_url || null,
      show_address: values.show_address,
      business_type: values.business_type || null,
      hours,
    };
  };

  const saveSection = async (
    setLoading: (v: boolean) => void,
    onSuccess?: () => void,
  ) => {
    setLoading(true);
    try {
      const { error } = await upsertStorePublicProfileAction(
        buildPayload(getValues()),
      );
      if (error) {
        toast.error(t("toasts.saveError"));
      } else {
        toast.success(t("toasts.saveSuccess"));
        onSuccess?.();
      }
    } catch {
      toast.error(t("toasts.saveError"));
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    const valid = await trigger("slug");
    if (!valid) return;
    saveSection(setIsSavingProfile, () => setSlugStatus("idle"));
  };
  const saveContact = () => saveSection(setIsSavingContact);
  const saveHours = () => saveSection(setIsSavingHours);

  const articleLang = ["es", "es-CO", "en"].includes(lang) ? lang : "en";
  const blogUrl = `https://martpos.app/${articleLang}/blog/public-business-page`;

  const [isActivating, setIsActivating] = useState(false);

  const activatePage = async () => {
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
        toast.success(t("toasts.saveSuccess"));
      }
    } catch {
      toast.error(t("toasts.saveError"));
    } finally {
      setIsActivating(false);
    }
  };

  const deactivatePage = async () => {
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
        toast.success(t("toasts.saveSuccess"));
      }
    } catch {
      toast.error(t("toasts.saveError"));
    } finally {
      setIsDeactivating(false);
    }
  };

  const DAY_KEYS = ["0", "1", "2", "3", "4", "5", "6"] as const;

  if (!isPublicValue) {
    return (
      <Empty className="min-h-[calc(100svh-10rem)]">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconWorldWww />
          </EmptyMedia>
          <EmptyTitle>{t("inactive.title")}</EmptyTitle>
          <EmptyDescription>{t("inactive.description")}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              disabled={isActivating}
              onClick={activatePage}
            >
              {isActivating ? t("actions.activating") : t("actions.activate")}
            </Button>
            <Button type="button" variant="outline" asChild>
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
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="mb-6">
        <PageTitle>{t("title")}</PageTitle>
        <Text variant="muted">{t("description")}</Text>
      </div>

      {/* Public profile section */}
      <Card>
        <CardHeader>
          <CardTitle>{t("sections.publicProfile")}</CardTitle>
          <Text variant="muted">{t("fields.isPublicDescription")}</Text>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{t("fields.slug")}</Label>
            <div className="flex items-center gap-2">
              <InputGroup className="gap-0 space-x-0 flex-1">
                <InputGroupAddon>
                  <InputGroupText>{t("fields.slugPrefix")}</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  className="pl-0! bg-muted text-muted-foreground cursor-default"
                  value={slugValue}
                  readOnly
                  tabIndex={-1}
                />
              </InputGroup>
              {slugValue && (
                <Button type="button" variant="outline" size="icon" asChild>
                  <a
                    href={`/${lang}/s/${slugValue}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("actions.preview")}
                    title={t("actions.preview")}
                  >
                    <IconExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5 shrink-0"
                onClick={() => { setDialogSlug(slugValue); setDialogSlugStatus("idle"); setSlugDialogOpen(true); }}
              >
                <IconEdit className="h-3.5 w-3.5" />
                {t("actions.changeSlug")}
              </Button>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="button"
              disabled={isSavingProfile}
              onClick={saveProfile}
            >
              {isSavingProfile ? t("actions.saving") : t("actions.save")}
            </Button>
          </div>

          {/* Slug change dialog */}
          <AlertDialog open={slugDialogOpen} onOpenChange={setSlugDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t("slug.changeTitle")}</AlertDialogTitle>
              </AlertDialogHeader>

              {profile?.can_change_slug === false ? (
                <div className="flex flex-col gap-3 py-2">
                  <div className="flex items-start gap-3 rounded-lg bg-muted p-4">
                    <IconClock className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{t("slug.cooldownTitle")}</p>
                      {profile.slug_next_change_at && (
                        <p className="text-sm text-muted-foreground">
                          {t("slug.cooldownDescription", {
                            date: formatDateOnly(profile.slug_next_change_at, {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }),
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 py-2">
                  <div className="flex items-center gap-2">
                    <InputGroup className="gap-0 space-x-0 flex-1">
                      <InputGroupAddon>
                        <InputGroupText>{t("fields.slugPrefix")}</InputGroupText>
                      </InputGroupAddon>
                      <InputGroupInput
                        className="pl-0!"
                        value={dialogSlug}
                        onChange={(e) => setDialogSlug(e.target.value)}
                        placeholder={suggestedSlug || "mi-tienda"}
                        autoFocus
                      />
                    </InputGroup>
                  </div>
                  {dialogSlugStatus !== "idle" && (
                    <Text
                      variant="caption"
                      className={{
                        checking: "text-muted-foreground",
                        available: "text-green-600",
                        taken: "text-red-500",
                        invalid: "text-red-500",
                        reserved: "text-red-500",
                        idle: "",
                      }[dialogSlugStatus]}
                    >
                      {{
                        checking: t("slug.checking"),
                        available: t("slug.available"),
                        taken: t("slug.taken"),
                        invalid: t("slug.invalid"),
                        reserved: t("slug.reserved"),
                        idle: "",
                      }[dialogSlugStatus]}
                    </Text>
                  )}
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
        </CardContent>
      </Card>

      {/* Contact info section */}
      <Card>
        <CardHeader>
          <CardTitle>{t("sections.contact")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description">{t("fields.description")}</Label>
            <InputGroup>
              <InputGroupTextarea
                id="description"
                rows={3}
                {...register("description")}
              />
            </InputGroup>
          </div>
          <div className="space-y-2">
            <Label htmlFor="business_type">{t("fields.businessType")}</Label>
            <InputGroup>
              <InputGroupAddon>
                <IconBriefcase className="size-4" />
              </InputGroupAddon>
              <InputGroupInput
                id="business_type"
                {...register("business_type")}
              />
            </InputGroup>
          </div>
          <div className="space-y-2">
            <Label htmlFor="public_phone">{t("fields.publicPhone")}</Label>
            <InputGroup>
              <InputGroupAddon>
                <IconPhone className="size-4" />
              </InputGroupAddon>
              <InputGroupInput
                id="public_phone"
                {...register("public_phone")}
              />
            </InputGroup>
          </div>
          <div className="space-y-2">
            <Label htmlFor="public_email">{t("fields.publicEmail")}</Label>
            <InputGroup>
              <InputGroupAddon>
                <IconMail className="size-4" />
              </InputGroupAddon>
              <InputGroupInput
                id="public_email"
                type="email"
                {...register("public_email")}
              />
            </InputGroup>
          </div>
          <div className="space-y-2">
            <Label htmlFor="whatsapp_url">{t("fields.whatsappUrl")}</Label>
            <InputGroup>
              <InputGroupAddon>
                <IconBrandWhatsapp className="size-4" />
              </InputGroupAddon>
              <InputGroupInput
                id="whatsapp_url"
                {...register("whatsapp_url")}
              />
            </InputGroup>
          </div>
          <div className="space-y-2">
            <Label htmlFor="website_url">{t("fields.websiteUrl")}</Label>
            <InputGroup>
              <InputGroupAddon>
                <IconWorld className="size-4" />
              </InputGroupAddon>
              <InputGroupInput id="website_url" {...register("website_url")} />
            </InputGroup>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <IconMapPin className="size-4 text-muted-foreground" />
              <Label htmlFor="show_address">{t("fields.showAddress")}</Label>
            </div>
            <Switch
              id="show_address"
              checked={watch("show_address")}
              onCheckedChange={(v) => setValue("show_address", v)}
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="button"
              disabled={isSavingContact}
              onClick={saveContact}
            >
              {isSavingContact ? t("actions.saving") : t("actions.save")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Hours section */}
      <Card>
        <CardHeader>
          <CardTitle>{t("sections.hours")}</CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {hoursValues.map((hour, index) => {
            const dayKey = DAY_KEYS[hour.day_of_week];
            const dayLabel = t(`hours.days.${dayKey}` as any);
            const isLast = index === hoursValues.length - 1;
            return (
              <div
                key={hour.day_of_week}
                className={`flex items-center gap-4 px-6 py-3 ${!isLast ? "border-b" : ""}`}
              >
                {/* Toggle */}
                <Switch
                  checked={!hour.is_closed}
                  onCheckedChange={(open) => {
                    const current = getValues("hours");
                    setValue(
                      "hours",
                      current.map((h, i) =>
                        i === index ? { ...h, is_closed: !open } : h,
                      ),
                    );
                  }}
                />

                {/* Day name */}
                <span className="w-28 text-sm font-medium">{dayLabel}</span>

                {/* Open: From … To … */}
                {!hour.is_closed ? (
                  <div className="flex flex-1 items-center gap-3">
                    <Text variant="muted" asChild>
                      <span className="text-xs">{t("hours.openTime")}</span>
                    </Text>
                    <TimeInput
                      value={hour.open_time}
                      onChange={(v) => {
                        const current = getValues("hours");
                        setValue(
                          "hours",
                          current.map((h, i) =>
                            i === index ? { ...h, open_time: v } : h,
                          ),
                        );
                      }}
                    />
                    <Text variant="muted" asChild>
                      <span className="text-xs">{t("hours.closeTime")}</span>
                    </Text>
                    <TimeInput
                      value={hour.close_time}
                      onChange={(v) => {
                        const current = getValues("hours");
                        setValue(
                          "hours",
                          current.map((h, i) =>
                            i === index ? { ...h, close_time: v } : h,
                          ),
                        );
                      }}
                    />
                  </div>
                ) : (
                  /* Closed */
                  <div className="flex flex-1 items-center gap-1.5 text-muted-foreground">
                    <IconLock className="size-3.5" />
                    <Text variant="muted" asChild>
                      <span className="text-xs">{t("hours.closed")}</span>
                    </Text>
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex justify-end px-6 py-4">
            <Button type="button" disabled={isSavingHours} onClick={saveHours}>
              {isSavingHours ? t("actions.saving") : t("actions.save")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Deactivate section — only shown when page is active */}
      {isPublicValue && (
        <Card className="border-destructive/40">
          <CardHeader>
            <CardTitle className="text-destructive">
              {t("sections.deactivate")}
            </CardTitle>
            <Text variant="muted">{t("actions.deactivateDescription")}</Text>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeactivating}
              onClick={deactivatePage}
            >
              {isDeactivating
                ? t("actions.deactivating")
                : t("actions.deactivate")}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
