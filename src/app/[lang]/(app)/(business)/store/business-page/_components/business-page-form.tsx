"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  upsertStorePublicProfileAction,
  checkSlugAvailableAction,
  type StorePublicProfile,
  type StorePublicHour,
} from "@features/stores";
import { IconExternalLink } from "@tabler/icons-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useParams } from "next/navigation";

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
    const existing = profile?.hours?.find((h) => h.day_of_week === defaultHour.day_of_week);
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

type SlugStatus = "idle" | "checking" | "available" | "taken" | "invalid" | "reserved";

type BusinessPageFormProps = {
  storeId: string;
  actorEmployeeId: string;
  profile: StorePublicProfile | null;
};

export function BusinessPageForm({ storeId, actorEmployeeId, profile }: BusinessPageFormProps) {
  const { t } = useTranslation("app-store-business-page");
  const params = useParams<{ lang: string }>();
  const lang = typeof params?.lang === "string" ? params.lang : "es";

  const [isSaving, setIsSaving] = useState(false);
  const [slugStatus, setSlugStatus] = useState<SlugStatus>("idle");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { register, handleSubmit, watch, setValue, getValues } = useForm<FormValues>({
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
      const { data } = await checkSlugAvailableAction({ slug, store_id: storeId });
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
    // Don't check if slug hasn't changed from saved value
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

  const onSubmit = async (values: FormValues) => {
    setIsSaving(true);
    try {
      const hours: StorePublicHour[] = values.hours.map((h) => ({
        day_of_week: h.day_of_week,
        open_time: h.is_closed ? null : h.open_time || null,
        close_time: h.is_closed ? null : h.close_time || null,
        is_closed: h.is_closed,
      }));

      const { error } = await upsertStorePublicProfileAction({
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
      });

      if (error) {
        toast.error(t("toasts.saveError"));
      } else {
        toast.success(t("toasts.saveSuccess"));
        setSlugStatus("idle");
      }
    } catch {
      toast.error(t("toasts.saveError"));
    } finally {
      setIsSaving(false);
    }
  };

  const DAY_KEYS = ["0", "1", "2", "3", "4", "5", "6"] as const;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Public profile section */}
      <Card>
        <CardHeader>
          <CardTitle>{t("sections.publicProfile")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <Label>{t("fields.isPublic")}</Label>
              <p className="text-sm text-muted-foreground">{t("fields.isPublicDescription")}</p>
            </div>
            <Switch
              checked={isPublicValue}
              onCheckedChange={(v) => setValue("is_public", v)}
            />
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="slug">{t("fields.slug")}</Label>
            <div className="flex items-center gap-0">
              <span className="flex h-10 items-center rounded-l-md border border-r-0 bg-muted px-3 text-sm text-muted-foreground">
                {t("fields.slugPrefix")}
              </span>
              <Input
                id="slug"
                className="rounded-l-none"
                {...register("slug")}
                placeholder="mi-tienda"
              />
            </div>
            {slugStatusText && (
              <p className={`text-xs ${slugStatusColor}`}>{slugStatusText}</p>
            )}
          </div>

          {slugValue && slugStatus !== "checking" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              asChild
            >
              <a
                href={`/${lang}/s/${slugValue}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2"
              >
                <IconExternalLink className="h-4 w-4" />
                {t("actions.preview")}
              </a>
            </Button>
          )}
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
            <Textarea
              id="description"
              rows={3}
              {...register("description")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="business_type">{t("fields.businessType")}</Label>
            <Input id="business_type" {...register("business_type")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="public_phone">{t("fields.publicPhone")}</Label>
            <Input id="public_phone" {...register("public_phone")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="public_email">{t("fields.publicEmail")}</Label>
            <Input id="public_email" type="email" {...register("public_email")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="whatsapp_url">{t("fields.whatsappUrl")}</Label>
            <Input id="whatsapp_url" {...register("whatsapp_url")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="website_url">{t("fields.websiteUrl")}</Label>
            <Input id="website_url" {...register("website_url")} />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show_address">{t("fields.showAddress")}</Label>
            <Switch
              id="show_address"
              checked={watch("show_address")}
              onCheckedChange={(v) => setValue("show_address", v)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Hours section */}
      <Card>
        <CardHeader>
          <CardTitle>{t("sections.hours")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {hoursValues.map((hour, index) => {
            const dayKey = DAY_KEYS[hour.day_of_week];
            const dayLabel = t(`hours.days.${dayKey}` as any);
            return (
              <div key={hour.day_of_week} className="flex flex-wrap items-center gap-3">
                <span className="w-28 text-sm font-medium">{dayLabel}</span>
                <Switch
                  checked={!hour.is_closed}
                  onCheckedChange={(open) => {
                    const current = getValues("hours");
                    const updated = current.map((h, i) =>
                      i === index ? { ...h, is_closed: !open } : h,
                    );
                    setValue("hours", updated);
                  }}
                />
                <span className="text-xs text-muted-foreground">
                  {hour.is_closed ? t("hours.closed") : t("hours.open")}
                </span>
                {!hour.is_closed && (
                  <>
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-muted-foreground">{t("hours.openTime")}</span>
                      <Input
                        type="time"
                        className="h-8 w-28 text-xs"
                        {...register(`hours.${index}.open_time`)}
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-muted-foreground">{t("hours.closeTime")}</span>
                      <Input
                        type="time"
                        className="h-8 w-28 text-xs"
                        {...register(`hours.${index}.close_time`)}
                      />
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="flex justify-end pb-8">
        <Button type="submit" disabled={isSaving}>
          {isSaving ? t("actions.saving") : t("actions.save")}
        </Button>
      </div>
    </form>
  );
}
