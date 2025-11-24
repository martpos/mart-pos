"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { DateRange } from "react-day-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "react-i18next";

interface FiltersProps {
  initialStart?: string;
  initialEnd?: string;
  initialStatus?: string;
  initialEmployeeId?: string;
}

export default function Filters({
  initialStart,
  initialEnd,
  initialStatus = "",
  initialEmployeeId = "",
}: FiltersProps) {
  const router = useRouter();

  const { t } = useTranslation("store-history-sales", {
    keyPrefix: "sales-filters",
  });

  const today = new Date();
  const defaultEnd = new Date(today);
  const defaultStart = new Date(today);
  defaultStart.setDate(today.getDate() - 7);

  const [date, setDate] = useState<DateRange | undefined>({
    from: initialStart ? new Date(initialStart) : defaultStart,
    to: initialEnd ? new Date(initialEnd) : defaultEnd,
  });

  const [status, setStatus] = useState(initialStatus);

  const [searchType, setSearchType] = useState<"employee" | "sale">("employee");
  const [employeeId, setEmployeeId] = useState(initialEmployeeId);
  const [saleId, setSaleId] = useState("");

  function applyFilters() {
    const params = new URLSearchParams();

    if (searchType === "employee" && employeeId) {
      params.set("employeeId", employeeId);
    }

    if (searchType === "sale" && saleId) {
      params.set("saleId", saleId);
    }

    if (date?.from) params.set("start", date.from.toISOString());
    if (date?.to) params.set("end", date.to.toISOString());
    if (status) params.set("status", status);

    router.push(`?${params.toString()}`);
  }

  function resetFilters() {
    router.push("?");
    const now = new Date();
    const past = new Date();
    past.setDate(now.getDate() - 7);
    setDate({ from: past, to: now });
    setStatus("");
    setEmployeeId("");
    setSaleId("");
    setSearchType("employee");
  }

  const formattedRange = date?.from
    ? date.to
      ? `${format(date.from, "dd MMM yyyy", { locale: es })} - ${format(
          date.to,
          "dd MMM yyyy",
          { locale: es }
        )}`
      : `${format(date.from, "dd MMM yyyy", { locale: es })}`
    : t("date_range_placeholder");

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        {/* RANGO DE FECHAS */}
        <div className="w-full">
          <label className="block text-sm font-medium mb-1">
            {t("label_date_range")}
          </label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn("w-full justify-start text-left font-normal")}
              >
                {formattedRange}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="range"
                selected={date}
                onSelect={setDate}
                numberOfMonths={1}
                locale={es}
                disabled={{ after: today }}
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* ESTADO */}
        <div className="w-full">
          <label className="block text-sm font-medium mb-1">
            {t("label_status")}
          </label>

          <Select
            value={status}
            onValueChange={(v) => (v === "null" ? setStatus("") : setStatus(v))}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("status_all")} />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="null">{t("status_all")}</SelectItem>
              <SelectItem value="completed">{t("status_completed")}</SelectItem>
              <SelectItem value="canceled">{t("status_canceled")}</SelectItem>
              <SelectItem value="draft">{t("status_draft")}</SelectItem>
              <SelectItem value="returned">{t("status_returned")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* BUSCAR POR */}
        <div className="w-full">
          <label className="block text-sm font-medium mb-1">
            {t("label_search_by")}
          </label>

          <Select
            value={searchType}
            onValueChange={(value) =>
              setSearchType(value as "employee" | "sale")
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="employee">
                {t("search_by_employee")}
              </SelectItem>
              <SelectItem value="sale">{t("search_by_sale")}</SelectItem>
            </SelectContent>
          </Select>

          <div className="mt-2">
            {searchType === "employee" ? (
              <Input
                placeholder={t("placeholder_employee")}
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
              />
            ) : (
              <Input
                placeholder={t("placeholder_sale")}
                value={saleId}
                onChange={(e) => setSaleId(e.target.value)}
              />
            )}
          </div>
        </div>

        {/* BOTONES */}
        <div className="flex gap-2 justify-end mt-4 md:mt-0">
          <Button onClick={applyFilters}>{t("button_filter")}</Button>
          <Button variant="secondary" onClick={resetFilters}>
            {t("button_clear")}
          </Button>
        </div>
      </div>
    </div>
  );
}
